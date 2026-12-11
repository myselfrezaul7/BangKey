import { CustomDictionaryEntry, NextCharSuggestion, PredictionCandidate } from '../types';
import { CONSONANT_JUKTOBORNO_MAP, JUKTOBORNO_LIST } from '../data/juktobornoData';
import {
  COMMON_BANGLA_WORDS,
  BIGRAM_NEXT_WORDS,
  NGRAM_NEXT_WORDS,
  SENTENCE_STARTERS,
} from '../data/banglaDictionary';
import { getWordPredictions, transliteratePhonetic } from '../data/banglaPhonetic';

export const ALL_KARS: Array<{ kar: string; name: string }> = [
  { kar: 'া', name: 'আ-কার' },
  { kar: 'ি', name: 'হ্রস্ব-ই-কার' },
  { kar: 'ী', name: 'দীর্ঘ-ঈ-কার' },
  { kar: 'ু', name: 'হ্রস্ব-উ-কার' },
  { kar: 'ূ', name: 'দীর্ঘ-ঊ-কার' },
  { kar: 'ৃ', name: 'ঋ-কার' },
  { kar: 'ে', name: 'এ-কার' },
  { kar: 'ৈ', name: 'ঐ-কার' },
  { kar: 'ো', name: 'ও-কার' },
  { kar: 'ৌ', name: 'ঔ-কার' },
];

export const SPECIAL_SIGNS = [
  { sign: '্', name: 'হসন্ত (যুক্তবর্ণ বানান)' },
  { sign: '\u200C', name: 'ZWNJ (যুক্ত না করার চিহ্ন)' },
  { sign: '\u200D', name: 'ZWJ (বিশেষ যুক্ত রূপ)' },
  { sign: 'ঁ', name: 'চন্দ্রবিন্দু' },
  { sign: 'ঃ', name: 'বিসর্গ' },
  { sign: 'ং', name: 'অনুস্বার' },
  { sign: 'ৎ', name: 'খণ্ড ত' },
  { sign: '৳', name: 'টাকা প্রতীক' },
];

const LEARNED_NGRAM_KEY = 'bangla_learned_ngrams_v1';

/**
 * Records a successful word transition (prevWord -> nextWord) into local user history
 */
export function recordUserWordTransition(prevWord: string, nextWord: string): void {
  if (!prevWord || !nextWord || prevWord === nextWord) return;
  try {
    const cleanPrev = prevWord.replace(/[।,\.?!:;"'“”‘’()\[\]{}\-—\s]/g, '').trim();
    const cleanNext = nextWord.replace(/[।,\.?!:;"'“”‘’()\[\]{}\-—\s]/g, '').trim();
    if (!cleanPrev || !cleanNext) return;

    const raw = typeof window !== 'undefined' ? localStorage.getItem(LEARNED_NGRAM_KEY) : null;
    const data: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    const list = data[cleanPrev] || [];
    const updated = [cleanNext, ...list.filter(w => w !== cleanNext)].slice(0, 8);
    data[cleanPrev] = updated;
    localStorage.setItem(LEARNED_NGRAM_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors in sandboxed environments
  }
}

/**
 * Retrieves learned next-word suggestions for a given word
 */
export function getLearnedNextWords(word: string): string[] {
  try {
    const clean = word.replace(/[।,\.?!:;"'“”‘’()\[\]{}\-—\s]/g, '').trim();
    if (!clean) return [];
    const raw = typeof window !== 'undefined' ? localStorage.getItem(LEARNED_NGRAM_KEY) : null;
    if (!raw) return [];
    const data: Record<string, string[]> = JSON.parse(raw);
    return data[clean] || [];
  } catch {
    return [];
  }
}

/**
 * Given the last entered character or cursor position in text,
 * compute intelligent next-character and kar recommendations.
 */
export function getNextCharacterPredictions(currentText: string): NextCharSuggestion[] {
  if (!currentText || currentText.trim().length === 0) {
    // Start of sentence suggestions: Common start consonants & vowels
    return [
      { char: 'আ', type: 'vowel', label: 'আ', previewResult: 'আ' },
      { char: 'ব', type: 'consonant', label: 'ব', previewResult: 'ব' },
      { char: 'ক', type: 'consonant', label: 'ক', previewResult: 'ক' },
      { char: 'এ', type: 'vowel', label: 'এ', previewResult: 'এ' },
      { char: 'স', type: 'consonant', label: 'স', previewResult: 'স' },
      { char: 'ম', type: 'consonant', label: 'ম', previewResult: 'ম' },
      { char: 'ত', type: 'consonant', label: 'ত', previewResult: 'ত' },
      { char: 'দ', type: 'consonant', label: 'দ', previewResult: 'দ' },
    ];
  }

  const lastChar = currentText.slice(-1);
  const suggestions: NextCharSuggestion[] = [];

  // Check if last character is a Bengali Consonant (ক - হ, ড়, ঢ়, য়)
  const isConsonant = /[\u0995-\u09B9\u09DC-\u09DF]/.test(lastChar);
  const isKar = /[\u09BE-\u09CC]/.test(lastChar);
  const isHasant = lastChar === '্';

  if (isHasant) {
    // User typed hasant, suggest valid consonants to form conjuncts OR ZWNJ to keep halant explicit!
    suggestions.push({
      char: '\u200C',
      type: 'zwnj',
      label: 'ZWNJ (হসন্ত বহাল)',
      breakdown: 'যুক্ত না করে হসন্ত বহাল রাখতে',
      previewResult: `${lastChar}\u200C`,
    });

    const prevChar = currentText.length >= 2 ? currentText.slice(-2, -1) : '';
    if (prevChar && CONSONANT_JUKTOBORNO_MAP[prevChar]) {
      const conjuncts = CONSONANT_JUKTOBORNO_MAP[prevChar];
      for (const conj of conjuncts.slice(0, 5)) {
        const found = JUKTOBORNO_LIST.find(j => j.glyph === conj);
        suggestions.push({
          char: found?.components[2] || 'র',
          type: 'juktoborno',
          label: conj,
          breakdown: found?.equation || `${prevChar} + ্`,
          previewResult: conj,
        });
      }
    } else {
      suggestions.push(
        { char: 'র', type: 'consonant', label: '্র (র-ফলা)', previewResult: '্র' },
        { char: 'য', type: 'consonant', label: '্য (য-ফলা)', previewResult: '্য' },
        { char: 'ব', type: 'consonant', label: '্ব (ব-ফলা)', previewResult: '্ব' },
        { char: 'ম', type: 'consonant', label: '্ম (ম-ফলা)', previewResult: '্ম' },
      );
    }
    return suggestions;
  }

  if (isConsonant) {
    // 1. Most frequent Kars for this consonant
    const priorityKars = ['া', 'ি', 'ে', 'ো', 'ু', 'ী', 'ৃ'];
    for (const kar of priorityKars) {
      const kObj = ALL_KARS.find(k => k.kar === kar);
      suggestions.push({
        char: kar,
        type: 'kar',
        label: `${lastChar}${kar}`,
        breakdown: `${lastChar} + ${kObj?.name || 'কার'}`,
        previewResult: `${lastChar}${kar}`,
      });
    }

    // 2. Juktoborno conjuncts that can form from this consonant
    const possibleConjuncts = CONSONANT_JUKTOBORNO_MAP[lastChar];
    if (possibleConjuncts && possibleConjuncts.length > 0) {
      for (const conj of possibleConjuncts.slice(0, 4)) {
        const found = JUKTOBORNO_LIST.find(j => j.glyph === conj);
        suggestions.push({
          char: conj,
          type: 'juktoborno',
          label: conj,
          breakdown: found ? found.equation : `${lastChar} যুক্তবর্ণ`,
          previewResult: conj,
        });
      }
    }

    // 3. Special signs (্ hasant, ং anusvara, ঁ chondrobindu)
    suggestions.push({
      char: '্',
      type: 'sign',
      label: '্ (হসন্ত)',
      breakdown: 'যুক্তবর্ণ তৈরির জন্য',
      previewResult: `${lastChar}্`,
    });
    suggestions.push({
      char: 'ঁ',
      type: 'sign',
      label: 'ঁ (চন্দ্রবিন্দু)',
      breakdown: 'অনুনাসিক চিহ্ন',
      previewResult: `${lastChar}ঁ`,
    });
    suggestions.push({
      char: 'ং',
      type: 'sign',
      label: 'ং (অনুস্বার)',
      breakdown: 'নাসিক্য বর্ণ',
      previewResult: `${lastChar}ং`,
    });
  } else if (isKar) {
    // After Kar, user usually types another consonant, Dari, or space
    suggestions.push(
      { char: 'র', type: 'consonant', label: 'র', previewResult: `${lastChar}র` },
      { char: 'ন', type: 'consonant', label: 'ন', previewResult: `${lastChar}ন` },
      { char: 'ল', type: 'consonant', label: 'ল', previewResult: `${lastChar}ল` },
      { char: 'ক', type: 'consonant', label: 'ক', previewResult: `${lastChar}ক` },
      { char: 'ত', type: 'consonant', label: 'ত', previewResult: `${lastChar}ত` },
      { char: 'স', type: 'consonant', label: 'স', previewResult: `${lastChar}স` },
      { char: 'ম', type: 'consonant', label: 'ম', previewResult: `${lastChar}ম` },
      { char: 'ব', type: 'consonant', label: 'ব', previewResult: `${lastChar}ব` },
      { char: '।', type: 'sign', label: '। (দাঁড়ি)', previewResult: '।' },
    );
  } else {
    // Other (vowel, sign, space)
    suggestions.push(
      { char: 'ক', type: 'consonant', label: 'ক', previewResult: 'ক' },
      { char: 'ম', type: 'consonant', label: 'ম', previewResult: 'ম' },
      { char: 'ব', type: 'consonant', label: 'ব', previewResult: 'ব' },
      { char: 'ত', type: 'consonant', label: 'ত', previewResult: 'ত' },
      { char: 'র', type: 'consonant', label: 'র', previewResult: 'র' },
      { char: 'স', type: 'consonant', label: 'স', previewResult: 'স' },
    );
  }

  return suggestions;
}

/**
 * Smart contextual prediction uniting current word predictions, n-grams, character prediction,
 * bigrams, user-learned transitions, and custom personal dictionary shortcuts.
 */
export function getContextualSuggestions(
  fullText: string,
  activeBuffer: string,
  customDictionary: CustomDictionaryEntry[] = [],
  composingBangla: string = '',
  cursorOffset?: number
): {
  wordCandidates: PredictionCandidate[];
  nextCharSuggestions: NextCharSuggestion[];
} {
  // Use text up to cursor position for caret-aware contextual predictions
  const textToAnalyze =
    typeof cursorOffset === 'number' && cursorOffset >= 0 && cursorOffset <= fullText.length
      ? fullText.slice(0, cursorOffset)
      : fullText;

  // -------------------------------------------------------------
  // BRANCH 1: User is currently typing phonetic English (activeBuffer)
  // -------------------------------------------------------------
  if (activeBuffer && activeBuffer.length > 0) {
    const rawWordCandidates = getWordPredictions(activeBuffer, 8);
    const wordCandidates: PredictionCandidate[] = [];

    // Check custom personal dictionary shortcuts first (highest priority)
    const lowerBuffer = activeBuffer.toLowerCase();
    const matchedCustom = customDictionary.filter(
      item => item.shortcut.toLowerCase() === lowerBuffer || item.shortcut.toLowerCase().startsWith(lowerBuffer)
    );

    for (const match of matchedCustom) {
      wordCandidates.push({
        word: match.expansion,
        score: 3000,
        source: 'custom',
        meaningOrHint: `কাস্টম শর্টকাট (${match.shortcut})`,
      });
    }

    // Add phonetic transliteration candidates (avoiding duplicates)
    for (const cand of rawWordCandidates) {
      if (!wordCandidates.some(w => w.word === cand.word)) {
        wordCandidates.push(cand);
      }
    }

    // Compute character suggestions using the resulting Bengali transliteration
    const bengaliForCharPrediction = composingBangla || transliteratePhonetic(activeBuffer).primary;
    const nextCharSuggestions = getNextCharacterPredictions(bengaliForCharPrediction);

    return { wordCandidates, nextCharSuggestions };
  }

  // -------------------------------------------------------------
  // BRANCH 2: Direct Bengali In-Progress Word Autocomplete
  // If activeBuffer is empty, but textToAnalyze does NOT end in whitespace or punctuation,
  // the user is currently in the middle of typing a Bengali word!
  // -------------------------------------------------------------
  const endsWithWhitespaceOrPunct = /[\s।,\.?!:;"'“”‘’()\[\]{}\-—]$/.test(textToAnalyze);

  if (textToAnalyze.length > 0 && !endsWithWhitespaceOrPunct) {
    // Extract the trailing non-whitespace token (the current word being typed)
    const tokens = textToAnalyze.split(/\s+/);
    const currentToken = tokens[tokens.length - 1] || '';

    // If the token contains Bengali characters, provide instant autocomplete predictions
    if (/[\u0980-\u09FF]/.test(currentToken)) {
      const wordCandidates: PredictionCandidate[] = [];

      // Check custom personal dictionary shortcuts
      for (const item of customDictionary) {
        if (item.shortcut.toLowerCase().startsWith(currentToken.toLowerCase())) {
          wordCandidates.push({
            word: item.expansion,
            score: 3000,
            source: 'custom',
            meaningOrHint: `কাস্টম শর্টকাট (${item.shortcut})`,
          });
        }
      }

      // Check common Bengali dictionary prefix match
      for (const item of COMMON_BANGLA_WORDS) {
        if (item.word.startsWith(currentToken)) {
          const isExact = item.word === currentToken;
          wordCandidates.push({
            word: item.word,
            score: item.weight + (isExact ? 600 : 200) - (item.word.length - currentToken.length) * 10,
            source: 'prefix',
            meaningOrHint: isExact ? 'সম্পূর্ণ শব্দ' : 'শব্দ সমাপ্তি',
          });
        }
      }

      // Sort by score descending
      wordCandidates.sort((a, b) => b.score - a.score);

      if (wordCandidates.length > 0) {
        const nextCharSuggestions = getNextCharacterPredictions(textToAnalyze);
        return {
          wordCandidates: wordCandidates.slice(0, 8),
          nextCharSuggestions,
        };
      }
    }
  }

  // -------------------------------------------------------------
  // BRANCH 3: Next Word Prediction (Contextual Language Model)
  // Clean tokens from trailing punctuation for pristine n-gram matching
  // -------------------------------------------------------------
  const wordCandidates: PredictionCandidate[] = [];

  const cleanWords = textToAnalyze
    .trim()
    .split(/\s+/)
    .map(w => w.replace(/[।,\.?!:;"'“”‘’()\[\]{}\-—]/g, '').trim())
    .filter(Boolean);

  const lastWord = cleanWords.length > 0 ? cleanWords[cleanWords.length - 1] : '';
  const secondLastWord = cleanWords.length > 1 ? cleanWords[cleanWords.length - 2] : '';

  // 1. Check User-Learned Recent Transitions (Highest relevance to this user)
  if (lastWord) {
    const learnedNext = getLearnedNextWords(lastWord);
    for (const lw of learnedNext) {
      if (!wordCandidates.some(c => c.word === lw)) {
        wordCandidates.push({
          word: lw,
          score: 2200,
          source: 'ngram',
          meaningOrHint: `আপনার ব্যবহারের ইতিহাস (${lastWord})`,
        });
      }
    }
  }

  // 2. Bigram context check: 2 preceding words (e.g. "আমার সোনার" -> "বাংলা", "কেমন আছেন" -> "ভাই")
  if (lastWord && secondLastWord) {
    const bigramKey = `${secondLastWord} ${lastWord}`;
    if (BIGRAM_NEXT_WORDS[bigramKey]) {
      for (const bw of BIGRAM_NEXT_WORDS[bigramKey]) {
        if (!wordCandidates.some(c => c.word === bw)) {
          wordCandidates.push({
            word: bw,
            score: 2000,
            source: 'ngram',
            meaningOrHint: `দ্বিপদ প্রসঙ্গ: "${bigramKey}"`,
          });
        }
      }
    }
  }

  // 3. Unigram context check: 1 preceding word (e.g. "আমি" -> "ভালো", "কেমন" -> "আছেন")
  if (lastWord && NGRAM_NEXT_WORDS[lastWord]) {
    for (const nw of NGRAM_NEXT_WORDS[lastWord]) {
      if (!wordCandidates.some(c => c.word === nw)) {
        wordCandidates.push({
          word: nw,
          score: 1400,
          source: 'ngram',
          meaningOrHint: `প্রসঙ্গ: "${lastWord}" এর পর`,
        });
      }
    }
  }

  // 4. Sentence Starter Check: If document is empty or last non-space character is a sentence boundary
  const trimmedEnd = fullText.trimEnd();
  const isSentenceStart =
    cleanWords.length === 0 ||
    trimmedEnd.endsWith('।') ||
    trimmedEnd.endsWith('?') ||
    trimmedEnd.endsWith('!') ||
    trimmedEnd.endsWith('\n');

  if (isSentenceStart) {
    for (const starter of SENTENCE_STARTERS) {
      if (!wordCandidates.some(c => c.word === starter)) {
        wordCandidates.push({
          word: starter,
          score: 1200,
          source: 'ngram',
          meaningOrHint: 'বাক্য শুরুর শব্দ',
        });
      }
    }
  }

  // 5. Fill remaining candidate slots with top common words
  if (wordCandidates.length < 8) {
    const defaults = ['আমি', 'আপনি', 'তুমি', 'আমাদের', 'ভালো', 'ধন্যবাদ', 'কেমন', 'সুন্দর', 'বাংলাদেশ', 'আজ'];
    for (const d of defaults) {
      if (!wordCandidates.some(c => c.word === d)) {
        wordCandidates.push({
          word: d,
          score: 800,
          source: 'ngram',
          meaningOrHint: 'জনপ্রিয় শব্দ',
        });
      }
      if (wordCandidates.length >= 8) break;
    }
  }

  const nextCharSuggestions = getNextCharacterPredictions(fullText);
  return {
    wordCandidates: wordCandidates.slice(0, 8),
    nextCharSuggestions,
  };
}
