import { useState, useRef, useCallback, useEffect } from 'react';
import { VoiceRumbleSettings } from '../types';
import { triggerVoiceRumble, warmAudioContext } from '../utils/audio';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface UseVoiceDictationOptions {
  rumbleSettings: VoiceRumbleSettings;
  relayToDesktop?: boolean;
  onTranscriptReady: (transcript: string) => void;
}

const BAR_COUNT = 12;
const INITIAL_BARS = Array.from({ length: BAR_COUNT }, () => 0.12);

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording'));
    reader.readAsDataURL(blob);
  });
}

function applyQuickLocalPunctuation(text: string): string {
  const cleaned = text
    .replace(/\s*(নতুন লাইন|নিউ লাইন|পরের লাইন)\s*/g, '\n')
    .replace(/\s*(দাঁড়ি|দাঁড়ি|ফুল স্টপ|ফুলস্টপ)\s*/g, '। ')
    .replace(/\s*(কমা)\s*/g, ', ')
    .replace(/\s*(প্রশ্নচিহ্ন|প্রশ্নবোধক চিহ্ন)\s*/g, '? ')
    .replace(/\s*(বিস্ময়চিহ্ন|বিস্ময়সূচক চিহ্ন)\s*/g, '! ')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
  if (!cleaned) return '';
  return /[।?!\n]$/.test(cleaned) ? cleaned : `${cleaned}।`;
}

export function useVoiceDictation({
  rumbleSettings,
  relayToDesktop = false,
  onTranscriptReady,
}: UseVoiceDictationOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [energy, setEnergy] = useState(0);
  const [bars, setBars] = useState<number[]>(INITIAL_BARS);
  const [rumblePulseTick, setRumblePulseTick] = useState(0);
  const [liveFinalDraft, setLiveFinalDraft] = useState('');
  const [liveInterimText, setLiveInterimText] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const rumbleSettingsRef = useRef<VoiceRumbleSettings>(rumbleSettings);
  useEffect(() => {
    rumbleSettingsRef.current = rumbleSettings;
  }, [rumbleSettings]);

  const isListeningRef = useRef(false);
  const shouldCommitRef = useRef(true);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recorderMimeTypeRef = useRef<string>('audio/webm');
  const analysisCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speechRecRef = useRef<SpeechRecognitionLike | null>(null);

  const liveFinalRef = useRef('');
  const liveInterimRef = useRef('');
  const startedAtRef = useRef<number>(0);
  const wasSpeakingRef = useRef(false);
  const lastPeakRumbleRef = useRef<number>(0);

  const cleanupResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.onend = null;
        speechRecRef.current.onresult = null;
        speechRecRef.current.onerror = null;
        speechRecRef.current.stop();
      } catch {
        // Ignore
      }
      speechRecRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (analysisCtxRef.current) {
      analysisCtxRef.current.close().catch(() => {});
      analysisCtxRef.current = null;
    }
    analyserRef.current = null;
    wasSpeakingRef.current = false;
    setIsSpeaking(false);
    setEnergy(0);
    setBars(INITIAL_BARS);
  }, []);

  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      shouldCommitRef.current = false;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore
        }
      }
      cleanupResources();
    };
  }, [cleanupResources]);

  const submitAudioAndDraft = useCallback(
    async (chunks: Blob[], mimeType: string, draft: string, duration: number) => {
      if (chunks.length === 0 && !draft.trim()) {
        setIsProcessing(false);
        setError('কোনো কথা শোনা যায়নি। মাইক্রোফোনে স্পষ্ট করে বলুন।');
        return;
      }

      setIsProcessing(true);
      try {
        let audioBase64 = '';
        if (chunks.length > 0) {
          const audioBlob = new Blob(chunks, { type: mimeType });
          if (audioBlob.size > 600) {
            audioBase64 = await blobToBase64(audioBlob);
          }
        }

        const res = await fetch('/api/dictate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: audioBase64 || undefined,
            mimeType,
            liveDraft: draft,
            durationSeconds: duration,
          }),
        });

        const data = await res.json();
        if (res.ok && data.success && data.transcript) {
          triggerVoiceRumble('commit', rumbleSettingsRef.current, 0.8);
          onTranscriptReady(data.transcript);
          setError(null);
        } else if (draft.trim()) {
          const fallback = applyQuickLocalPunctuation(draft);
          triggerVoiceRumble('commit', rumbleSettingsRef.current, 0.7);
          onTranscriptReady(fallback);
          setError(null);
        } else {
          setError(data.error || 'কথা রূপান্তর করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
        }
      } catch {
        if (draft.trim()) {
          const fallback = applyQuickLocalPunctuation(draft);
          triggerVoiceRumble('commit', rumbleSettingsRef.current, 0.7);
          onTranscriptReady(fallback);
          setError(null);
        } else {
          setError('নেটওয়ার্ক সমস্যা। আবার চেষ্টা করুন।');
        }
      } finally {
        setIsProcessing(false);
        liveFinalRef.current = '';
        liveInterimRef.current = '';
        setLiveFinalDraft('');
        setLiveInterimText('');
        setDurationSeconds(0);
      }
    },
    [onTranscriptReady]
  );

  const startListening = useCallback(async () => {
    if (isListeningRef.current || isProcessing) return;
    warmAudioContext();
    setError(null);
    setLiveFinalDraft('');
    setLiveInterimText('');
    setDurationSeconds(0);
    liveFinalRef.current = '';
    liveInterimRef.current = '';
    audioChunksRef.current = [];
    shouldCommitRef.current = true;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('এই ব্রাউজারে মাইক্রোফোন সাপোর্ট পাওয়া যায়নি।');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      mediaStreamRef.current = stream;
      isListeningRef.current = true;
      startedAtRef.current = Date.now();
      setIsListening(true);
      if (relayToDesktop) {
        void fetch('/api/desktop-voice/ready', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ready: true }),
        }).catch(() => {});
      }

      // Tactile Gboard wake-up rumble
      triggerVoiceRumble('start', rumbleSettingsRef.current, 0.75);
      setRumblePulseTick(t => t + 1);

      // Set up Web Audio AnalyserNode for real-time vocal energy, waveform & rumble triggers
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);

        analysisCtxRef.current = ctx;
        analyserRef.current = analyser;

        const freqData = new Uint8Array(analyser.frequencyBinCount);
        const timeData = new Uint8Array(analyser.fftSize);

        const analyzeFrame = () => {
          if (!isListeningRef.current || !analyserRef.current) return;

          analyserRef.current.getByteTimeDomainData(timeData);
          analyserRef.current.getByteFrequencyData(freqData);

          // Compute normalized RMS vocal energy
          let sumSq = 0;
          for (let i = 0; i < timeData.length; i++) {
            const norm = (timeData[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / timeData.length);
          const normalizedEnergy = Math.min(1, rms * 4.8);
          setEnergy(normalizedEnergy);

          // Sample 12 speech-band frequency bars (bins 2..48 roughly 300Hz-4kHz)
          const nextBars: number[] = [];
          const binStep = 3;
          for (let i = 0; i < BAR_COUNT; i++) {
            const binStart = 2 + i * binStep;
            let binSum = 0;
            for (let j = 0; j < binStep; j++) {
              binSum += freqData[Math.min(freqData.length - 1, binStart + j)] || 0;
            }
            const avg = binSum / (binStep * 255);
            // Weight center bars slightly taller for balanced Gboard aesthetic
            const centerBoost = 1 - Math.abs(i - (BAR_COUNT - 1) / 2) / BAR_COUNT;
            nextBars.push(Math.max(0.12, Math.min(1, avg * (1.1 + centerBoost * 0.55) + normalizedEnergy * 0.25)));
          }
          setBars(nextBars);

          // Voice Activity & Gboard Cadence-Synced Rumble Trigger
          const nowMs = performance.now();
          const speakingNow = normalizedEnergy > 0.14;
          setIsSpeaking(speakingNow);

          if (speakingNow && !wasSpeakingRef.current) {
            // Speech onset rumble!
            wasSpeakingRef.current = true;
            lastPeakRumbleRef.current = nowMs;
            triggerVoiceRumble('onset', rumbleSettingsRef.current, normalizedEnergy);
            setRumblePulseTick(t => t + 1);
          } else if (speakingNow && normalizedEnergy > 0.24 && nowMs - lastPeakRumbleRef.current > 185) {
            // Rhythmic cadence rumble synced to vocal peaks while talking
            lastPeakRumbleRef.current = nowMs;
            triggerVoiceRumble('peak', rumbleSettingsRef.current, normalizedEnergy);
            setRumblePulseTick(t => t + 1);
          } else if (!speakingNow && normalizedEnergy < 0.08) {
            wasSpeakingRef.current = false;
          }

          rafRef.current = requestAnimationFrame(analyzeFrame);
        };

        rafRef.current = requestAnimationFrame(analyzeFrame);
      }

      // Start MediaRecorder to send high-accuracy audio to Gemini 3.5 Transcribe
      if (!relayToDesktop && typeof MediaRecorder !== 'undefined') {
        const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
        const chosenType = preferredTypes.find(t => MediaRecorder.isTypeSupported(t)) || '';
        recorderMimeTypeRef.current = chosenType ? chosenType.split(';')[0] : 'audio/webm';

        const recorder = chosenType
          ? new MediaRecorder(stream, { mimeType: chosenType })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (ev: BlobEvent) => {
          if (ev.data && ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = () => {
          const chunks = [...audioChunksRef.current];
          const draft = `${liveFinalRef.current} ${liveInterimRef.current}`.trim();
          const duration = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
          audioChunksRef.current = [];

          if (shouldCommitRef.current) {
            submitAudioAndDraft(chunks, recorderMimeTypeRef.current, draft, duration);
          }
        };

        mediaRecorderRef.current = recorder;
        recorder.start(250);
      }

      // Start parallel browser Web Speech API for zero-latency live Bangla preview
      const SpeechRecCtor =
        (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;

      if (SpeechRecCtor) {
        try {
          const rec = new SpeechRecCtor();
          rec.lang = 'bn-BD';
          rec.continuous = true;
          rec.interimResults = true;

          rec.onresult = (event: SpeechRecognitionEventLike) => {
            let finalAppend = '';
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const res = event.results[i];
              const chunk = res[0]?.transcript || '';
              if (res.isFinal) {
                finalAppend += `${chunk} `;
              } else {
                interim += chunk;
              }
            }
            if (finalAppend.trim()) {
              liveFinalRef.current = `${liveFinalRef.current} ${finalAppend.trim()}`.trim();
              setLiveFinalDraft(liveFinalRef.current);
              if (relayToDesktop) {
                void fetch('/api/desktop-voice/chunk', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ text: `${finalAppend.trim()} ` }),
                }).catch(() => {});
              }
            }
            liveInterimRef.current = interim.trim();
            setLiveInterimText(liveInterimRef.current);
          };

          rec.onerror = () => {
            // Audio recording via MediaRecorder continues seamlessly even if browser SpeechRecognition errors
          };

          rec.onend = () => {
            if (isListeningRef.current && speechRecRef.current === rec) {
              try {
                rec.start();
              } catch {
                // Ignore restart races
              }
            }
          };

          speechRecRef.current = rec;
          rec.start();
        } catch {
          // Proceed with MediaRecorder + Gemini Transcribe only
        }
      } else if (relayToDesktop) {
        setError('এই Chrome সংস্করণে লাইভ বাংলা ভয়েস টাইপিং পাওয়া যায়নি।');
        isListeningRef.current = false;
        setIsListening(false);
        void fetch('/api/desktop-voice/ready', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ready: false }),
        }).catch(() => {});
        cleanupResources();
        return;
      }

      // Live duration timer
      timerIntervalRef.current = setInterval(() => {
        setDurationSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
      }, 500);
    } catch (err: unknown) {
      cleanupResources();
      isListeningRef.current = false;
      setIsListening(false);
      if (relayToDesktop) {
        void fetch('/api/desktop-voice/ready', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ready: false }),
        }).catch(() => {});
      }
      const errName = err instanceof Error ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setError('মাইক্রোফোন অনুমতি দেওয়া হয়নি। ব্রাউজার থেকে মাইক্রোফোন চালু করুন।');
      } else {
        setError('মাইক্রোফোন চালু করা যায়নি। ডিভাইস চেক করুন।');
      }
    }
  }, [cleanupResources, isProcessing, relayToDesktop, submitAudioAndDraft]);

  const stopListening = useCallback(() => {
    if (!isListeningRef.current) return;
    isListeningRef.current = false;
    shouldCommitRef.current = true;
    setIsListening(false);
    triggerVoiceRumble('stop', rumbleSettingsRef.current, 0.5);

    if (relayToDesktop) {
      void fetch('/api/desktop-voice/stop', { method: 'POST' }).catch(() => {});
      cleanupResources();
      setLiveFinalDraft('');
      setLiveInterimText('');
      setDurationSeconds(0);
      return;
    }

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        const draft = `${liveFinalRef.current} ${liveInterimRef.current}`.trim();
        const duration = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
        submitAudioAndDraft([], recorderMimeTypeRef.current, draft, duration);
      }
    } else {
      const draft = `${liveFinalRef.current} ${liveInterimRef.current}`.trim();
      const duration = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      submitAudioAndDraft([], recorderMimeTypeRef.current, draft, duration);
    }

    cleanupResources();
  }, [cleanupResources, relayToDesktop, submitAudioAndDraft]);

  const cancelListening = useCallback(() => {
    isListeningRef.current = false;
    shouldCommitRef.current = false;
    setIsListening(false);
    setIsProcessing(false);
    setError(null);
    liveFinalRef.current = '';
    liveInterimRef.current = '';
    setLiveFinalDraft('');
    setLiveInterimText('');
    setDurationSeconds(0);

    if (relayToDesktop) {
      void fetch('/api/desktop-voice/stop', { method: 'POST' }).catch(() => {});
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    cleanupResources();
  }, [cleanupResources, relayToDesktop]);

  const clearError = useCallback(() => setError(null), []);

  const livePreview = `${liveFinalDraft} ${liveInterimText}`.trim();

  return {
    isListening,
    isProcessing,
    isSpeaking,
    energy,
    bars,
    rumblePulseTick,
    livePreview,
    durationSeconds,
    error,
    startListening,
    stopListening,
    cancelListening,
    clearError,
  };
}
