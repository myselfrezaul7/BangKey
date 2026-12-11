import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Printer,
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Mail,
  Heart,
  Users,
  Coffee,
  FileText,
  Calendar,
  MapPin,
  Feather,
  Stamp,
  Sliders,
  Maximize2,
  Download,
  Plane,
} from 'lucide-react';
import { ThemeConfig } from '../types';

interface ChitiLikhunModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialText: string;
  theme: ThemeConfig;
  isMesmerizingEntrance?: boolean;
}

export type LetterTheme = 'parchment' | 'blue-inland' | 'ruled-pad' | 'typewriter';
export type LetterCategory = 'family' | 'love' | 'friend' | 'probash' | 'formal';

interface LetterData {
  blessingHeader: string;
  placeAndDate: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  postscript: string;
  vintageStampText: string;
  envelope: {
    sender: string;
    receiver: string;
  };
}

export interface CategoryPreset {
  id: LetterCategory;
  name: string;
  senderName: string;
  receiverName: string;
  place: string;
  eraYear: string;
  preferredTheme: LetterTheme;
  letter: LetterData;
}

export const CATEGORY_PRESETS: Record<LetterCategory, CategoryPreset> = {
  family: {
    id: 'family',
    name: 'পরিবারের চিঠি',
    senderName: 'রফিক আহমেদ',
    receiverName: 'শ্রদ্ধাস্পদেষু আব্বাজান',
    place: 'শান্তিনগর, ঢাকা',
    eraYear: '১৯৮৫',
    preferredTheme: 'parchment',
    letter: {
      blessingHeader: 'এলাহী ভরসা',
      placeAndDate: 'শান্তিনগর, ঢাকা\n১৫ই আশ্বিন, ১৩৯২ বঙ্গাব্দ (১৯৮৫ খ্রিষ্টাব্দ)',
      salutation: 'শ্রদ্ধাস্পদেষু আব্বাজান,',
      paragraphs: [
        'পত্রের শুরুতে আমার বুকভরা ভালোবাসা ও সশ্রদ্ধ কদমবুসি গ্রহণ করিবেন। আশা করি পরম করুণাময়ের অশেষ রহমতে বাড়ির ছোট-বড় সকলে কুশলেই আছেন। অনেকদিন যাবত আপনার কোনো পত্র না পাইয়া মনটা ভীষন ব্যাকুল হইয়া ছিল।',
        'এখানে আমার দিনকাল একপ্রকার কাটিয়া যাইতেছে। অফিসের কাজ ও মেসের খাবারদাবার চলনসই। তবে সদাই মনটা বাড়ির উঠোন আর আম্মাজানের হাতের রান্নার পানে টানিয়া রাখে। সামনের মাসের শুরুতে ডাকযোগে মানিঅর্ডার মারফত কিছু টাকা পাঠাইবার ব্যবস্থা করিব। ছোট বোনটির পড়াশোনা কেমন চলিতেছে জানাইবেন।',
        'চিঠির উত্তর শীঘ্র পাঠাইবেন। ডাকপিয়নের সাইকেলের ঘণ্টার অপেক্ষায় সদাই কান পাতিয়া থাকি। বাড়ির সকলকে আমার আন্তরিক সালাম ও স্নেহাশীষ জানাইবেন।',
      ],
      closing: 'ইতি,\nআপনারই একান্ত স্নেহের সন্তান\nরফিক',
      postscript: 'পুনশ্চ: আম্মাজানকে নিয়মিত প্রেসারের ঔষধ খাইতে বলিবেন। বাড়ির ধানের খবরও চিঠিতে লিখিবেন।',
      vintageStampText: 'বাংলাদেশ ডাক • ৭৫ পয়সা • জিপিও ঢাকা ১৯৮৫',
      envelope: {
        sender: 'প্রেরক: রফিক আহমেদ\nবাসা নং: ১২/বি, শান্তিনগর, ঢাকা-১০০০',
        receiver: 'প্রাপক: জনাব মোঃ শামসুল হক\nগ্রাম: আনন্দপুর, ডাকঘর: সোনাইমুড়ী\nউপজেলা: সোনাইমুড়ী, জেলা: নোয়াখালী',
      },
    },
  },
  love: {
    id: 'love',
    name: 'প্রেমের চিঠি',
    senderName: 'রফিক',
    receiverName: 'পরম প্রিয়তমেষু শায়লা',
    place: 'বকুলতলা, ঢাকা',
    eraYear: '১৯৮৪',
    preferredTheme: 'parchment',
    letter: {
      blessingHeader: 'হৃদয়েশ্বরী',
      placeAndDate: 'বকুলতলা, ঢাকা\nশ্রাবণসন্ধ্যা, ১৩৯১ বঙ্গাব্দ (১৯৮৪ খ্রিষ্টাব্দ)',
      salutation: 'আমার নয়নমণি, পরম প্রিয়তমেষু শায়লা,',
      paragraphs: [
        'পত্রের শুরুতেই আমার অন্তরের অতলান্ত প্রেম আর একবুক বকুলফুলের সুবাস নিও। আজ হঠাৎ শ্রাবণের ঘনঘোর বাদল নামিয়াছে; ঝুম বৃষ্টির রিমঝিম শব্দে কেবলই তোমার ডাগর চোখের সজল চাহনি আর মিষ্টি হাসির কথা মনে পড়িতেছে। কতদিন দেখি না তোমায়! এই দীর্ঘ বিরহের প্রতিটি ক্ষণ যেন এক যুগ সম।',
        'চিঠির প্রতিটি অক্ষরে আমার অব্যক্ত ভালোবাসার ব্যাকুলতা জড়াইয়া পাঠাইলাম। বিকেলের পড়ন্ত রোদে যখন ডাকপিয়নের সাইকেলের ঘণ্টার মিষ্টি টুংটাং আওয়াজ শুনি, বুকটা কেঁপে ওঠে—ভাবি এই বুঝি তোমার নীল খামের সুবাসিত চিঠি আসিল! নীল কালির হরফে তোমার একটু ছোঁয়া পাইবার তরে কত বিনিদ্র রজনী কাটিয়া যায়, যদি জানিতে!',
        'পত্রপাঠ উত্তর দিও প্রিয়তমা। ডাকপিয়ন ফিরিবার পথে যেন তোমার উত্তরটি লইয়া যাইতে পারে। নিজের শরীরের যত্ন নিও। সদাই তোমার পথ চাহিয়া রহিলাম।',
      ],
      closing: 'চিরদিনের,\nতোমারই পাগল প্রেমিক\nরফিক',
      postscript: 'পুনশ্চ: চিঠির খামের ভাঁজে একটি রক্তগোলাপের শুকনা পাপড়ি রাখিয়া দিলাম, তোমার আঁচলে বাঁধিয়া রাখিও।',
      vintageStampText: 'বাংলাদেশ ডাক • প্রেমের ডাক • ৫০ পয়সা • ঢাকা ১৯৮৪',
      envelope: {
        sender: 'প্রেরক: রফিক আহমেদ\nবাসা নং ১২/এ, শান্তিনগর, ঢাকা-১০০০',
        receiver: 'প্রাপক: শায়লা পারভীন\nবকুল ভিলা, রোড নং ৭, ধানমন্ডি আ/এ, ঢাকা',
      },
    },
  },
  friend: {
    id: 'friend',
    name: 'বন্ধুর চিঠি',
    senderName: 'রফিক',
    receiverName: 'প্রিয় বন্ধু শফিক',
    place: 'ঢাকা বিশ্ববিদ্যালয়',
    eraYear: '১৯৮৬',
    preferredTheme: 'blue-inland',
    letter: {
      blessingHeader: 'দোস্ত ভরসা',
      placeAndDate: 'মধুর ক্যান্টিন, ঢাকা বিশ্ববিদ্যালয়\n১০ই কার্তিক, ১৩৯৩ বঙ্গাব্দ (১৯৮৬ খ্রিষ্টাব্দ)',
      salutation: 'প্রিয় বন্ধু শফিক, দোস্ত আমার,',
      paragraphs: [
        'পত্রের শুরুতে আমার বুকভরা ভালোবাসা ও লাল সালাম গ্রহণ করিস। কেমন আছিস রে দোস্ত? অনেকদিন যাবত তোর কোনো সাড়াশব্দ নাই, ভাবলাম একটা লম্বা চিঠি লিখিয়াই তোকে ভালোমতো একহাত লই। আমাদের ফেলে আসা দিনগুলোর কথা বড্ড মনে পড়ে।',
        'বিশ্ববিদ্যালয়ের ক্যাম্পাস আগের মতোই আছে। মধুর ক্যান্টিনের চা আর গরম শিঙাড়া খাইতে বসিলে এখনও তোর সেই তুমুল রাজনৈতিক তর্কের কথা খুব মনে পড়ে। তোর হোস্টেলের সেই ক্যাসেট প্লেয়ারে হেমন্ত ও কিশোর কুমারের গান বাজানো আর রাত জাগিয়া আড্ডা দেওয়ার কথা ভাবিলে মনটা উদাস হইয়া যায়। শুনলাম তুই নাকি নতুন চাকরিতে ঢুকার পর মহা ব্যস্ত হইয়া পড়িয়াছিস?',
        'সামনের ছুটিতে তুই ঢাকা আসিলে অবশ্যই দেখা করিস, অনেক গল্প জমিয়া আছে। চিঠি পাওয়া মাত্রই অন্তত চার পাতার একখানা জবাব পাঠাইবি, কোনো অজুহাত চলিবে না কিন্তু!',
      ],
      closing: 'তোরই আজীবনের বন্ধু,\nরফিক',
      postscript: 'পুনশ্চ: তোর কাছে আমার যে ‘পথের পাঁচালী’ বইটা ছিল, এবার আসিলে ফেরত লইয়া আসিস যেন!',
      vintageStampText: 'বাংলাদেশ ডাক • তার ও ডাক বিভাগ • ৭৫ পয়সা • ১৯৮৬',
      envelope: {
        sender: 'প্রেরক: রফিক আহমেদ\nকক্ষ নং ২০৪, শহীদুল্লাহ হল, ঢাকা বিশ্ববিদ্যালয়, ঢাকা',
        receiver: 'প্রাপক: মোঃ শফিকুল আলম\nরেলওয়ে অফিসার্স কলোনি, পাহাড়তলী, চট্টগ্রাম',
      },
    },
  },
  probash: {
    id: 'probash',
    name: 'প্রবাসীর চিঠি',
    senderName: 'রফিক আহমেদ',
    receiverName: 'শ্রদ্ধেয়া আম্মাজান',
    place: 'রিয়াদ, সৌদি আরব',
    eraYear: '১৯৮৭',
    preferredTheme: 'blue-inland',
    letter: {
      blessingHeader: 'আল্লাহ ভরসা • By Air Mail',
      placeAndDate: 'রিয়াদ, সৌদি আরব\n১০ই মহররম, ১৪০৮ হিজরি (১৯৮৭ খ্রিষ্টাব্দ)',
      salutation: 'শ্রদ্ধেয়া আম্মাজান ও বাড়ির সকলে,',
      paragraphs: [
        'পত্রের শুরুতে সুদূর বিদেশের তপ্ত মরুভূমি হইতে আমার কোটি সালাম ও কদমবুসি গ্রহণ করিবেন। আশা করি দেশের মাটিতে আপনারা পরম করুণাময়ের অশেষ কৃপায় সকলে ভালো আছেন। অনেকদিন যাবত আপনাদের কোনো নীল এরোগ্রাম বা পত্র না পাইয়া মনটা শুকাইয়া কাঠ হইয়া ছিল।',
        'এখানকার দিনকাল প্রচণ্ড গরমে আর হাড়ভাঙা খাটুনিতে কাটিতেছে। কোম্পানির ক্যাম্পে শত কষ্ট থাকিলেও আপনাদের মুখের কথা ভাবিয়া সব সহ্য করিয়া লই। গত সপ্তাহে দেশে ছুটিতে যাওয়া এক পরিচিত ভাইয়ের মারফত কিছু রিয়াল ও এক টিন গুঁড়ো দুধ পাঠাইয়াছি। ছোট ভাইয়ের মাদ্রাসার বেতন ও কোরবানির ব্যবস্থা যেন ঠিকমতো হয় খেয়াল রাখিবেন।',
        'আমার জন্য একটুও চিন্তা করিবেন না। মনটা শুধু দেশের মাটির গন্ধ আর বাড়ির উঠোনের নিমগাছটার জন্য কাঁদে। পত্রের উত্তর দ্রুত এরোগ্রামে পাঠাইবেন, ডাকের পানে পথ চাহিয়া রহিলাম।',
      ],
      closing: 'ইতি,\nআপনাদেরই পরবাসী সন্তান\nরফিক',
      postscript: 'পুনশ্চ: আব্বাজানের জন্য কাশ্মীরি শাল ও সুরমা পরের চালানে পাঠাইব ইনশাআল্লাহ।',
      vintageStampText: 'PAR AVION • এয়ার মেইল • বাংলাদেশ ডাক ১৯৮৭',
      envelope: {
        sender: 'From: Rafiq Ahmed\nP.O. Box 4210, Riyadh, Kingdom of Saudi Arabia',
        receiver: 'প্রাপক: বেগম রোকেয়া খাতুন\nগ্রাম: রায়পুর, ডাকঘর: রায়পুর, জেলা: লক্ষ্মীপুর, বাংলাদেশ',
      },
    },
  },
  formal: {
    id: 'formal',
    name: 'আনুষ্ঠানিক চিঠি',
    senderName: 'রফিক আহমেদ',
    receiverName: 'ব্যবস্থাপনা পরিচালক মহোদয়',
    place: 'মতিঝিল বা/এ, ঢাকা',
    eraYear: '১৯৮৫',
    preferredTheme: 'typewriter',
    letter: {
      blessingHeader: 'বিসমিল্লাহির রাহমানির রাহিম',
      placeAndDate: 'মতিঝিল বা/এ, ঢাকা\n২৪শে নভেম্বর, ১৯৮৫ খ্রিষ্টাব্দ',
      salutation: 'বরাবর,\nব্যবস্থাপনা পরিচালক মহোদয়,',
      paragraphs: [
        'বিনীত নিবেদন এই যে, বিগত ১২ই নভেম্বর দৈনিক ইত্তেফাক পত্রিকায় প্রকাশিত বিজ্ঞপ্তির প্রেক্ষিতে আমি আপনার স্বনামধন্য প্রতিষ্ঠানে একজন আগ্রহী প্রার্থী হিসেবে এই আবেদনপত্র পেশ করিতেছি।',
        'আমি বিগত কয়েক বৎসর যাবত সংশ্লিষ্ট ক্ষেত্রে সততা, একাগ্রতা ও নিষ্ঠার সাথে কর্মসম্পাদন করিয়া আসিতেছি। আমার শিক্ষাগত যোগ্যতা ও অভিজ্ঞতার যাবতীয় সনদপত্র এই পত্রের সহিত যথাযথভাবে সংযুক্ত করিলাম। আপনি অনুগ্রহপূর্বক আমাকে সুযোগ প্রদান করিলে আমার মেধা ও শ্রম দ্বারা প্রতিষ্ঠানের সুনাম বৃদ্ধিতে সর্বদা সচেষ্ট থাকিব।',
        'অতএব, মহোদয়ের সমীপে বিনীত প্রার্থনা, অনুগ্রহপূর্বক আমার আবেদনপত্রটি সুবিবেচনা করিয়া আমাকে সংশ্লিষ্ট পদের মৌখিক পরীক্ষার সুযোগ দানে বাধিত করিবেন।',
      ],
      closing: 'বিনীত নিবেদক,\nরফিক আহমেদ\nমতিঝিল বাণিজ্যিক এলাকা, ঢাকা-১০০০',
      postscript: 'সংযুক্তি: শিক্ষাগত যোগ্যতার সত্যায়িত অনুলিপি ও ২ কপি পাসপোর্ট সাইজ ছবি।',
      vintageStampText: 'বাংলাদেশ রাজস্ব স্ট্যাম্প • দুই টাকা • ১৯৮৫',
      envelope: {
        sender: 'প্রেরক: রফিক আহমেদ\nবাসা নং: ৫, দিলকুশা আ/এ, ঢাকা-১০০০',
        receiver: 'প্রাপক: ব্যবস্থাপনা পরিচালক\nবাংলাদেশ জুট মিলস কর্পোরেশন (BJMC), মতিঝিল বা/এ, ঢাকা',
      },
    },
  },
};

export const ChitiLikhunModal: React.FC<ChitiLikhunModalProps> = ({
  isOpen,
  onClose,
  initialText,
  theme,
  isMesmerizingEntrance = false,
}) => {
  const [letterTheme, setLetterTheme] = useState<LetterTheme>('parchment');
  const [category, setCategory] = useState<LetterCategory>('family');
  const [senderName, setSenderName] = useState(CATEGORY_PRESETS.family.senderName);
  const [receiverName, setReceiverName] = useState(CATEGORY_PRESETS.family.receiverName);
  const [place, setPlace] = useState(CATEGORY_PRESETS.family.place);
  const [eraYear, setEraYear] = useState(CATEGORY_PRESETS.family.eraYear);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showEnvelope, setShowEnvelope] = useState(true);
  const [saveNotification, setSaveNotification] = useState<string | null>(null);

  // Track if user has customized fields so switching categories preserves user details
  const [hasUserEditedSender, setHasUserEditedSender] = useState(false);
  const [hasUserEditedReceiver, setHasUserEditedReceiver] = useState(false);
  const [hasUserEditedPlace, setHasUserEditedPlace] = useState(false);

  // Letter content data initialized with the authentic family preset
  const [letter, setLetter] = useState<LetterData>(() => {
    const base = CATEGORY_PRESETS.family.letter;
    if (initialText && initialText.trim()) {
      return {
        ...base,
        paragraphs: [
          base.paragraphs[0],
          initialText.trim(),
          base.paragraphs[2],
        ],
      };
    }
    return { ...base };
  });

  // When category changes, immediately update the example chiti tone, phrasing, stamp & theme while preserving user-customized names/places
  const handleSelectCategory = (cat: LetterCategory) => {
    setCategory(cat);
    const preset = CATEGORY_PRESETS[cat];
    if (!preset) return;

    const newSender = hasUserEditedSender ? senderName : preset.senderName;
    const newReceiver = hasUserEditedReceiver ? receiverName : preset.receiverName;
    const newPlace = hasUserEditedPlace ? place : preset.place;

    if (!hasUserEditedSender) setSenderName(preset.senderName);
    if (!hasUserEditedReceiver) setReceiverName(preset.receiverName);
    if (!hasUserEditedPlace) setPlace(preset.place);
    setEraYear(preset.eraYear);
    setLetterTheme(preset.preferredTheme);

    const updatedLetter: LetterData = {
      ...preset.letter,
      placeAndDate: hasUserEditedPlace
        ? `${newPlace}\n${preset.letter.placeAndDate.split('\n')[1] || preset.letter.placeAndDate}`
        : preset.letter.placeAndDate,
    };

    if (hasUserEditedSender || hasUserEditedReceiver || hasUserEditedPlace) {
      updatedLetter.envelope = {
        sender: `প্রেরক:\n${newSender}\n${newPlace}`,
        receiver: `প্রাপক:\n${newReceiver}\nগ্রাম: শান্তিপ্রিয়, ডাকঘর: সদর,\nজিলা: ঢাকা-১২০৫`,
      };
    }

    setLetter(updatedLetter);
    triggerSaveAlert(`'${preset.name}'-এর সুর ও বয়ানে পরিবর্তিত হয়েছে`);
  };

  // Option to inject the initial typed text into the current tone
  const handleInjectUserDraft = () => {
    if (!initialText || !initialText.trim()) return;
    setLetter(prev => ({
      ...prev,
      paragraphs: [
        prev.paragraphs[0] || 'পত্রের প্রারম্ভে আমার আন্তরিক সালাম ও ভালোবাসা জানিবেন।',
        initialText.trim(),
        prev.paragraphs[2] || 'চিঠির উত্তর শীঘ্র পাঠাইবেন, ডাকপিয়নের পথ চাহিয়া থাকিব।',
      ],
    }));
    triggerSaveAlert('আপনার খসড়া টেক্সট চিঠির বয়ানে যুক্ত হয়েছে');
  };

  if (!isOpen) return null;

  // AI Generation function to transform into authentic 80s Bangla letter
  const handleAiGenerate = async (customCategory?: LetterCategory) => {
    const activeCat = customCategory || category;
    setIsGenerating(true);
    try {
      const baseDraft = initialText.trim() || letter.paragraphs.join('\n\n');
      const res = await fetch('/api/ai-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: baseDraft,
          letterType: activeCat,
          senderName,
          receiverName,
          place,
          eraYear,
        }),
      });

      const data = await res.json();
      if (data.success && data.letter) {
        setLetter(data.letter);
      }
    } catch (err) {
      console.error('AI 80s Letter Error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Direct print as PDF with semantic state serialization and multiple fallback strategies
  const handlePrint = () => {
    try {
      triggerSaveAlert('প্রিন্ট ও PDF ডায়লগ চালু হচ্ছে...');

      const printContent = `
        <!DOCTYPE html>
        <html lang="bn">
        <head>
          <meta charset="utf-8" />
          <title>৮০-র দশকের চিঠি - ${eraYear}</title>
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;600;700&display=swap" rel="stylesheet">
          <style>
            @page {
              size: A4 portrait;
              margin: 14mm 16mm;
            }
            * {
              box-sizing: border-box;
            }
            body {
              margin: 0;
              padding: 0;
              background-color: #ffffff;
              font-family: 'Noto Serif Bengali', 'Hind Siliguri', serif, sans-serif;
              color: ${paperStyle.color};
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .letter-sheet {
              background: ${paperStyle.background} !important;
              color: ${paperStyle.color} !important;
              border: 2px solid ${paperStyle.borderColor} !important;
              padding: 22mm 18mm !important;
              position: relative;
              min-height: 250mm;
              font-size: 13pt;
              line-height: 1.85;
            }
            .blessing {
              text-align: center;
              font-weight: 700;
              font-size: 14pt;
              margin-bottom: 16px;
              opacity: 0.85;
            }
            .header-row {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 22px;
            }
            .stamp-badge {
              border: 2px dashed ${letter.stamp.color};
              padding: 6px 12px;
              text-align: center;
              font-size: 9.5pt;
              font-weight: bold;
              color: ${letter.stamp.color};
              background: rgba(255,255,255,0.65);
            }
            .date-place {
              text-align: right;
              font-size: 11pt;
              white-space: pre-line;
              line-height: 1.5;
            }
            .salutation {
              font-size: 13.5pt;
              font-weight: 700;
              margin-bottom: 16px;
            }
            .para {
              font-size: 12.5pt;
              line-height: 1.85;
              text-indent: 26px;
              margin-bottom: 14px;
              text-align: justify;
            }
            .closing {
              text-align: right;
              margin-top: 26px;
              white-space: pre-line;
              font-size: 12.5pt;
              line-height: 1.6;
              font-weight: 600;
            }
            .postscript {
              margin-top: 22px;
              padding-top: 10px;
              border-top: 1px dashed ${paperStyle.borderColor};
              font-size: 11pt;
              font-style: italic;
            }
            .envelope-section {
              margin-top: 32px;
              border: 2px solid ${paperStyle.borderColor};
              padding: 16px;
              background: rgba(255, 255, 255, 0.45);
              page-break-inside: avoid;
              break-inside: avoid;
            }
            .envelope-grid {
              display: table;
              width: 100%;
              margin-top: 10px;
            }
            .envelope-col {
              display: table-cell;
              width: 50%;
              vertical-align: top;
              padding: 8px 12px;
            }
            .envelope-divider {
              border-right: 1px dashed #888;
            }
            .pin-box {
              display: inline-block;
              width: 16px;
              height: 16px;
              border: 1px solid #555;
              text-align: center;
              line-height: 16px;
              font-size: 9pt;
              margin-left: 2px;
              background: #fff;
            }
          </style>
        </head>
        <body>
          <div class="letter-sheet">
            <div class="blessing">${letter.blessingHeader}</div>
            <div class="header-row">
              <div class="stamp-badge">
                ${letter.stamp.name}<br/>${letter.stamp.denomination}
              </div>
              <div class="date-place">${letter.placeAndDate.replace(/\n/g, '<br/>')}</div>
            </div>
            <div class="salutation">${letter.salutation}</div>
            <div class="body-content">
              ${letter.paragraphs.map(p => `<p class="para">${p}</p>`).join('')}
            </div>
            <div class="closing">${letter.closing.replace(/\n/g, '<br/>')}</div>
            ${letter.postscript ? `<div class="postscript">পুনশ্চ: ${letter.postscript}</div>` : ''}
            ${showEnvelope ? `
              <div class="envelope-section">
                <div style="font-weight:bold; font-size:10pt; border-bottom:1px solid #999; padding-bottom:4px;">
                  ৮০-র দশকের ইনল্যান্ড ডাক খাম (Envelope)
                </div>
                <div class="envelope-grid">
                  <div class="envelope-col envelope-divider">
                    <strong style="font-size:9.5pt; color:#854d0e;">[প্রেরক / FROM]</strong><br/>
                    <div style="white-space:pre-line; margin-top:4px; font-size:10.5pt;">${letter.envelope.sender}</div>
                  </div>
                  <div class="envelope-col">
                    <strong style="font-size:9.5pt; color:#854d0e;">[প্রাপক / TO]</strong><br/>
                    <div style="white-space:pre-line; margin-top:4px; font-size:10.5pt; font-weight:600;">${letter.envelope.receiver}</div>
                    <div style="margin-top:8px; font-size:9pt;">
                      পিন / কোড: <span class="pin-box">১</span><span class="pin-box">০</span><span class="pin-box">০</span><span class="pin-box">০</span>
                    </div>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>
        </body>
        </html>
      `;

      // Priority 1: Hidden clean iframe printing
      const existingFrame = document.getElementById('chiti-isolated-print-frame');
      if (existingFrame) existingFrame.remove();

      const printFrame = document.createElement('iframe');
      printFrame.id = 'chiti-isolated-print-frame';
      printFrame.style.position = 'fixed';
      printFrame.style.right = '0';
      printFrame.style.bottom = '0';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = '0';
      printFrame.style.visibility = 'hidden';
      document.body.appendChild(printFrame);

      const frameDoc = printFrame.contentWindow?.document || printFrame.contentDocument;
      if (frameDoc) {
        frameDoc.open();
        frameDoc.write(printContent);
        frameDoc.close();

        setTimeout(() => {
          try {
            printFrame.contentWindow?.focus();
            printFrame.contentWindow?.print();
          } catch {
            window.print();
          } finally {
            setTimeout(() => {
              if (document.body.contains(printFrame)) {
                document.body.removeChild(printFrame);
              }
            }, 3000);
          }
        }, 500);
      } else {
        window.print();
      }
    } catch (err) {
      console.error('Print Error:', err);
      window.print();
    }
  };

  // Save as formatted Word Document (.doc) with native Microsoft Word Section XML formatting
  const handleSaveDoc = () => {
    const docHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>৮০-র দশকের চিঠি - ${eraYear}</title>
        <!--[if gte mso 9]>
        <xml>
        <w:WordDocument>
          <w:View>Print</w:View>
          <w:Zoom>100</w:Zoom>
          <w:DoNotOptimizeForBrowser/>
        </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          @page WordSection1 {
            size: 595.3pt 841.9pt;
            margin: 54pt 54pt 54pt 54pt;
            mso-header-margin: 36pt;
            mso-footer-margin: 36pt;
            mso-paper-source: 0;
          }
          div.WordSection1 {
            page: WordSection1;
          }
          body {
            font-family: 'Noto Serif Bengali', 'SolaimanLipi', 'Kalpurush', 'Vrinda', 'Georgia', serif;
            font-size: 12.5pt;
            line-height: 1.85;
            color: #292524;
            background-color: #faf3e0;
            margin: 0;
            padding: 0;
          }
          .letter-card {
            border: 2pt solid #8B5A2B;
            background: #FAF3E0;
            padding: 28pt;
          }
          .blessing { text-align: center; font-weight: bold; font-size: 14pt; margin-bottom: 18pt; color: #78350F; }
          .stamp-box {
            border: 1.5pt dashed #B45309;
            padding: 6pt 10pt;
            font-size: 9.5pt;
            font-weight: bold;
            color: #B45309;
            text-align: center;
          }
          .date-place { text-align: right; margin-bottom: 20pt; white-space: pre-line; font-size: 11pt; }
          .salutation { font-weight: bold; font-size: 13pt; margin-bottom: 14pt; }
          p.para { margin-bottom: 14pt; text-indent: 26pt; line-height: 1.85; text-align: justify; }
          .closing { text-align: right; margin-top: 26pt; white-space: pre-line; font-weight: bold; font-size: 12pt; }
          .postscript { margin-top: 20pt; font-style: italic; border-top: 1pt dashed #A8A29E; padding-top: 8pt; font-size: 11pt; }
          .envelope-table { margin-top: 30pt; border: 1.5pt solid #78350F; width: 100%; background: #FFFDF9; }
        </style>
      </head>
      <body>
        <div class="WordSection1">
          <div class="letter-card">
            <div class="blessing">${letter.blessingHeader}</div>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 16pt;">
              <tr>
                <td width="30%" valign="top">
                  <div class="stamp-box">${letter.stamp.name}<br/>${letter.stamp.denomination}</div>
                </td>
                <td width="70%" align="right" valign="top">
                  <div class="date-place">${letter.placeAndDate.replace(/\n/g, '<br/>')}</div>
                </td>
              </tr>
            </table>
            <div class="salutation">${letter.salutation}</div>
            ${letter.paragraphs.map(p => `<p class="para">${p}</p>`).join('')}
            <div class="closing">${letter.closing.replace(/\n/g, '<br/>')}</div>
            ${letter.postscript ? `<div class="postscript">পুনশ্চ: ${letter.postscript}</div>` : ''}
            ${showEnvelope ? `
              <table class="envelope-table" cellpadding="14" cellspacing="0">
                <tr>
                  <td colspan="2" style="background:#F5EBE0; border-bottom:1pt solid #78350F; font-weight:bold; font-size:10pt;">
                    ৮০-র দশকের ইনল্যান্ড ডাক খাম (Envelope)
                  </td>
                </tr>
                <tr>
                  <td width="50%" valign="top" style="border-right: 1pt dashed #78350F; font-size:10.5pt;">
                    <strong style="color:#78350F;">[প্রেরক / FROM]</strong><br/>
                    ${letter.envelope.sender.replace(/\n/g, '<br/>')}
                  </td>
                  <td width="50%" valign="top" style="font-size:10.5pt;">
                    <strong style="color:#78350F;">[প্রাপক / TO]</strong><br/>
                    <strong>${letter.envelope.receiver.replace(/\n/g, '<br/>')}</strong><br/><br/>
                    <span style="font-size:9pt;">পিন / কোড: [১] [০] [০] [০]</span>
                  </td>
                </tr>
              </table>
            ` : ''}
          </div>
        </div>
      </body>
      </html>
    `;
    const blob = new Blob([docHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bangla_Chiti_${eraYear}_${new Date().toISOString().slice(0, 10)}.doc`;
    a.click();
    URL.revokeObjectURL(url);
    triggerSaveAlert('Word ডকুমেন্ট (.doc) সফলভাবে সেভ হয়েছে!');
  };

  // Save as plain text file (.txt)
  const handleSaveTxt = () => {
    const fullText = `${letter.blessingHeader}\n\n${letter.placeAndDate}\n\n${letter.salutation}\n\n${letter.paragraphs.join('\n\n')}\n\n${letter.closing}\n\n${letter.postscript}\n\n---\n${letter.envelope.sender}\n${letter.envelope.receiver}`;
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bangla_Chiti_${eraYear}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    triggerSaveAlert('টেক্সট ফাইল (.txt) ডাউনলোড হয়েছে!');
  };

  const triggerSaveAlert = (msg: string) => {
    setSaveNotification(msg);
    setTimeout(() => setSaveNotification(null), 3000);
  };

  // Copy plain text
  const handleCopyText = async () => {
    const fullText = `${letter.blessingHeader}\n\n${letter.placeAndDate}\n\n${letter.salutation}\n\n${letter.paragraphs.join('\n\n')}\n\n${letter.closing}\n\n${letter.postscript}\n\n---\n${letter.envelope.sender}\n${letter.envelope.receiver}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      triggerSaveAlert('চিঠির টেক্সট ক্লিপবোর্ডে কপি হয়েছে!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  // Theme paper styles
  const getPaperStyle = () => {
    switch (letterTheme) {
      case 'blue-inland':
        return {
          background: '#dbeafe',
          color: '#1e3a8a',
          borderColor: '#3b82f6',
          ruledLine: 'rgba(59, 130, 246, 0.25)',
        };
      case 'ruled-pad':
        return {
          background: '#fefce8',
          color: '#1c1917',
          borderColor: '#e2e8f0',
          ruledLine: 'rgba(56, 189, 248, 0.35)',
        };
      case 'typewriter':
        return {
          background: '#f8fafc',
          color: '#0f172a',
          borderColor: '#cbd5e1',
          ruledLine: 'transparent',
        };
      case 'parchment':
      default:
        return {
          background: '#faf3e0',
          color: '#292524',
          borderColor: '#d6c7a1',
          ruledLine: 'rgba(180, 140, 90, 0.2)',
        };
    }
  };

  const paperStyle = getPaperStyle();

  return (
    <div
      id="chiti-likhun-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-md overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      {/* Printable Stylesheet injected directly */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #chiti-likhun-printable-surface, #chiti-likhun-printable-surface * {
            visibility: visible !important;
          }
          #chiti-likhun-modal-overlay {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            background: transparent !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          #chiti-likhun-dialog {
            border: none !important;
            box-shadow: none !important;
            background: transparent !important;
            max-height: none !important;
            width: 100% !important;
            overflow: visible !important;
            transform: none !important;
          }
          .chiti-screen-only, .no-print {
            display: none !important;
          }
          .chiti-preview-scroll-container {
            overflow: visible !important;
            background: transparent !important;
            padding: 0 !important;
            margin: 0 !important;
            display: block !important;
          }
          #chiti-likhun-printable-surface {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 24mm 20mm !important;
            box-shadow: none !important;
            border: 1px solid #999 !important;
            border-radius: 0 !important;
            background: ${paperStyle.background} !important;
            color: ${paperStyle.color} !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
        }
      `}</style>

      {/* Save / Feedback Floating Notification Toast */}
      <AnimatePresence>
        {saveNotification && (
          <motion.div
            initial={{ opacity: 0, y: -25, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-5 py-2.5 rounded-2xl bg-amber-500 text-stone-950 font-bangla text-xs font-bold shadow-2xl border-2 border-amber-300 flex items-center gap-2 pointer-events-none"
          >
            <Check className="w-4 h-4 text-emerald-950" />
            <span>{saveNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        id="chiti-likhun-dialog"
        initial={isMesmerizingEntrance ? { scale: 0.65, rotateX: -22, opacity: 0, y: 35 } : { scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, rotateX: 0, opacity: 1, y: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 280 }}
        className="w-full max-w-4xl max-h-[94vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border transition-all relative"
        style={{
          backgroundColor: theme.windowBg,
          borderColor: theme.keyBorder,
          color: theme.keyText,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Mesmerizing Entrance Banner */}
        {isMesmerizingEntrance && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="bg-gradient-to-r from-amber-600/30 via-amber-500/25 to-amber-600/30 border-b border-amber-500/30 px-4 py-1.5 flex items-center justify-between text-xs text-amber-200 chiti-screen-only font-bangla shrink-0"
          >
            <div className="flex items-center gap-2 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span>১৯৮০র দশকের ডাকঘরের ইনল্যান্ড চিঠি উন্মোচিত হয়েছে!</span>
            </div>
            <span className="text-[10px] bg-amber-400/20 px-2 py-0.5 rounded-full text-amber-300 font-semibold hidden sm:inline">
              ডাকটিকিট ও ভিন্টেজ খাম সংযুক্ত
            </span>
          </motion.div>
        )}

        {/* Header */}
        <div
          className="flex items-center justify-between px-4 sm:px-5 py-3 border-b select-none shrink-0 chiti-screen-only"
          style={{
            backgroundColor: theme.headerBg,
            borderColor: theme.keyBorder,
          }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-xs">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base font-bangla text-amber-300">
                  চিঠি লিখুন PDF • আশির দশকের বাংলা চিঠি
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold hidden sm:inline">
                  ১৯৮০র দশকের সোনালী ডাকযুগ
                </span>
              </div>
              <p className="text-[11px] opacity-70 font-bangla">
                আপনার লেখাকে আশির দশকের ঐতিহ্যবাহী ডাকটিকিট, সিলমোহর ও ভাবাবেগ সহ ভিন্টেজ বাংলা চিঠিতে রূপান্তর করে PDF প্রিন্ট করুন
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg opacity-70 hover:opacity-100 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar: Category & AI Generation Bar */}
        <div
          className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2.5 text-xs select-none shrink-0 font-bangla chiti-screen-only"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.keyBorder }}
        >
          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="opacity-70 text-[11px] mr-1 hidden sm:inline">চিঠির ধরণ:</span>
            <button
              id="chiti-cat-family-btn"
              onClick={() => handleSelectCategory('family')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                category === 'family'
                  ? 'bg-amber-500 text-stone-950 shadow-xs'
                  : 'hover:bg-white/10 opacity-80'
              }`}
              title="পরিবারের চিঠি ও আব্বাজান/আম্মাজানের বয়ান"
            >
              <Users className="w-3 h-3" />
              <span>পরিবারের চিঠি</span>
            </button>

            <button
              id="chiti-cat-love-btn"
              onClick={() => handleSelectCategory('love')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                category === 'love'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'hover:bg-white/10 opacity-80'
              }`}
              title="প্রেম ও বিরহের সুবাসিত চিঠি"
            >
              <Heart className="w-3 h-3" />
              <span>প্রেমের চিঠি</span>
            </button>

            <button
              id="chiti-cat-friend-btn"
              onClick={() => handleSelectCategory('friend')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                category === 'friend'
                  ? 'bg-sky-500 text-white shadow-xs'
                  : 'hover:bg-white/10 opacity-80'
              }`}
              title="বন্ধুর চিঠি ও মধুর ক্যান্টিনের স্মৃতি"
            >
              <Coffee className="w-3 h-3" />
              <span>বন্ধুর চিঠি</span>
            </button>

            <button
              id="chiti-cat-probash-btn"
              onClick={() => handleSelectCategory('probash')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                category === 'probash'
                  ? 'bg-teal-500 text-white shadow-xs'
                  : 'hover:bg-white/10 opacity-80'
              }`}
              title="সুদূর প্রবাস হইতে নীল এরোগ্রামের চিঠি"
            >
              <Plane className="w-3 h-3" />
              <span>প্রবাসীর চিঠি</span>
            </button>

            <button
              id="chiti-cat-formal-btn"
              onClick={() => handleSelectCategory('formal')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                category === 'formal'
                  ? 'bg-indigo-500 text-white shadow-xs'
                  : 'hover:bg-white/10 opacity-80'
              }`}
              title="দাপ্তরিক ও আনুষ্ঠানিক আবেদনপত্র"
            >
              <FileText className="w-3 h-3" />
              <span>আনুষ্ঠানিক</span>
            </button>

            {initialText && initialText.trim() && (
              <button
                id="chiti-inject-draft-btn"
                onClick={handleInjectUserDraft}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-amber-500/50 text-amber-300 hover:bg-amber-500/10 transition-all cursor-pointer flex items-center gap-1 ml-1"
                title="আপনার টাইপ করা লেখা বর্তমান চিঠির মূল অংশে বসান"
              >
                <Feather className="w-3 h-3" />
                <span>আমার খসড়া বসান</span>
              </button>
            )}
          </div>

          {/* AI Trigger */}
          <button
            id="ai-generate-80s-letter-btn"
            onClick={() => handleAiGenerate()}
            disabled={isGenerating}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md ${
              isGenerating
                ? 'opacity-70 animate-pulse bg-amber-600 text-white'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 active:scale-95'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'এআই চিঠি তৈরি করছে...' : '✨ এআই দিয়ে ৮০-র দশকের চিঠিতে সাজান'}</span>
          </button>
        </div>

        {/* Customization Options Strip */}
        <div
          className="px-4 py-2 border-b flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 font-bangla opacity-90 chiti-screen-only"
          style={{ borderColor: theme.keyBorder }}
        >
          {/* Paper Style Selector */}
          <div className="flex items-center gap-1.5">
            <span className="opacity-70 text-[11px]">কাগজের ধরণ:</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setLetterTheme('parchment')}
                className={`px-2 py-0.5 rounded text-[11px] border transition-all cursor-pointer ${
                  letterTheme === 'parchment'
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300 font-bold'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                📜 বাদামি চিঠি প্যাড
              </button>
              <button
                onClick={() => setLetterTheme('blue-inland')}
                className={`px-2 py-0.5 rounded text-[11px] border transition-all cursor-pointer ${
                  letterTheme === 'blue-inland'
                    ? 'border-blue-400 bg-blue-500/20 text-blue-300 font-bold'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                ✉️ নীল ইনল্যান্ড চিঠি
              </button>
              <button
                onClick={() => setLetterTheme('ruled-pad')}
                className={`px-2 py-0.5 rounded text-[11px] border transition-all cursor-pointer ${
                  letterTheme === 'ruled-pad'
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300 font-bold'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                📝 দাগটানা কাগজ
              </button>
              <button
                onClick={() => setLetterTheme('typewriter')}
                className={`px-2 py-0.5 rounded text-[11px] border transition-all cursor-pointer ${
                  letterTheme === 'typewriter'
                    ? 'border-white bg-white/20 text-white font-bold'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                ⌨️ টাইপরাইটার বন্ড
              </button>
            </div>
          </div>

          {/* Location & Year */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3 opacity-60" />
              <input
                type="text"
                value={place}
                onChange={e => {
                  setPlace(e.target.value);
                  setHasUserEditedPlace(true);
                }}
                placeholder="স্থান"
                className="w-16 px-1.5 py-0.5 rounded border text-[11px] outline-none"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.keyBorder, color: theme.keyText }}
              />
            </div>

            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 opacity-60" />
              <select
                value={eraYear}
                onChange={e => setEraYear(e.target.value)}
                className="px-1.5 py-0.5 rounded border text-[11px] outline-none cursor-pointer font-bangla"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.keyBorder, color: theme.keyText }}
              >
                <option value="১৯৮০">১৯৮০ খ্রিঃ</option>
                <option value="১৯৮২">১৯৮২ খ্রিঃ</option>
                <option value="১৯৮৫">১৯৮৫ খ্রিঃ</option>
                <option value="১৯৮৮">১৯৮৮ খ্রিঃ</option>
                <option value="১৯৮৯">১৯৮৯ খ্রিঃ</option>
              </select>
            </div>

            <label className="flex items-center gap-1 text-[11px] cursor-pointer">
              <input
                type="checkbox"
                checked={showEnvelope}
                onChange={e => setShowEnvelope(e.target.checked)}
                className="rounded accent-amber-500"
              />
              <span>খাম ও ডাকটিকিট অন্তর্ভুক্ত</span>
            </label>
          </div>
        </div>

        {/* Scrollable Letter Live Preview */}
        <div className="flex-1 p-2 sm:p-5 md:p-6 overflow-y-auto bg-stone-900/60 flex justify-center items-start chiti-preview-scroll-container">
          {/* Printable Letter Surface */}
          <div
            id="chiti-likhun-printable-surface"
            className="w-full max-w-2xl rounded-xl shadow-2xl p-4 sm:p-8 md:p-10 border transition-all duration-200 relative overflow-hidden font-bangla selection:bg-amber-500/20"
            style={{
              backgroundColor: paperStyle.background,
              color: paperStyle.color,
              borderColor: paperStyle.borderColor,
              boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)',
            }}
          >
            {/* Airmail Border Accent if blue-inland */}
            {letterTheme === 'blue-inland' && (
              <div
                className="absolute inset-x-0 top-0 h-2 bg-repeat-x"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, #ef4444, #ef4444 10px, transparent 10px, transparent 15px, #3b82f6 15px, #3b82f6 25px, transparent 25px, transparent 30px)',
                }}
              />
            )}

            {/* Vintage Double-line Decorative Border Frame */}
            <div
              className="absolute inset-3 border-2 pointer-events-none rounded-lg opacity-40"
              style={{ borderColor: paperStyle.borderColor }}
            />
            <div
              className="absolute inset-4 border pointer-events-none rounded-md opacity-25"
              style={{ borderColor: paperStyle.borderColor }}
            />

            {/* Top Vintage Rubber Stamp & Postal Seal (Top Right) */}
            <div className="flex justify-between items-start mb-6 relative z-10">
              {/* Top Center Blessing Header */}
              <div className="flex-1 text-center">
                <input
                  type="text"
                  value={letter.blessingHeader}
                  onChange={e => setLetter({ ...letter, blessingHeader: e.target.value })}
                  className="text-center font-bold text-sm tracking-widest uppercase bg-transparent outline-none border-b border-transparent hover:border-black/20 focus:border-amber-600 transition-colors"
                  style={{ color: letterTheme === 'blue-inland' ? '#1e3a8a' : '#78350f' }}
                  title="ক্লিক করে আশীর্বাদ বাণী এডিট করুন"
                />
                <div className="w-16 h-0.5 mx-auto mt-0.5 opacity-30 bg-current" />
              </div>

              {/* 1980s Vintage Postage Stamp (ডাকটিকিট) */}
              {showEnvelope && (
                <div className="flex items-center gap-2 shrink-0 select-none">
                  {/* Circular Ink Postmark Seal */}
                  <div
                    className="w-16 h-16 rounded-full border-2 border-dashed flex flex-col items-center justify-center text-center p-1 transform -rotate-12 opacity-80"
                    style={{
                      borderColor: letterTheme === 'blue-inland' ? '#1d4ed8' : '#854d0e',
                      color: letterTheme === 'blue-inland' ? '#1d4ed8' : '#854d0e',
                    }}
                  >
                    <span className="text-[7px] font-bold tracking-tighter uppercase">DACCA G.P.O.</span>
                    <span className="text-[8px] font-extrabold tracking-widest">{eraYear}</span>
                    <span className="text-[6px] opacity-90">ডাকঘর ঢাকা</span>
                  </div>

                  {/* Serrated Rectangular Stamp */}
                  <div
                    className="w-14 h-16 rounded-xs border-2 border-dashed p-1 flex flex-col justify-between items-center text-center shadow-xs transform rotate-2"
                    style={{
                      backgroundColor: letterTheme === 'blue-inland' ? '#bfdbfe' : '#fef3c7',
                      borderColor: letterTheme === 'blue-inland' ? '#2563eb' : '#b45309',
                      color: letterTheme === 'blue-inland' ? '#1e40af' : '#78350f',
                    }}
                  >
                    <span className="text-[7px] font-extrabold tracking-tight">বাংলাদেশ ডাক</span>
                    <div className="my-auto opacity-70">
                      <Feather className="w-4 h-4 mx-auto" />
                    </div>
                    <span className="text-[7px] font-bold">৭৫ পয়সা</span>
                  </div>
                </div>
              )}
            </div>

            {/* Place & Date (Top Right below stamp) */}
            <div className="flex justify-end mb-5 relative z-10">
              <div className="text-right text-xs leading-relaxed opacity-85 font-medium whitespace-pre-line">
                <textarea
                  value={letter.placeAndDate}
                  onChange={e => setLetter({ ...letter, placeAndDate: e.target.value })}
                  rows={2}
                  className="bg-transparent outline-none text-right resize-none border-b border-transparent hover:border-black/20 focus:border-amber-600 transition-colors w-64 text-xs font-bangla"
                />
              </div>
            </div>

            {/* Salutation (সম্বোধন) */}
            <div className="mb-4 relative z-10">
              <input
                type="text"
                value={letter.salutation}
                onChange={e => setLetter({ ...letter, salutation: e.target.value })}
                className="font-bold text-base sm:text-lg bg-transparent outline-none border-b border-transparent hover:border-black/20 focus:border-amber-600 transition-colors w-full"
                style={{ color: letterTheme === 'blue-inland' ? '#1e3a8a' : '#451a03' }}
              />
            </div>

            {/* Letter Body Paragraphs */}
            <div
              className="space-y-4 text-sm sm:text-base leading-loose relative z-10"
              style={{
                fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', serif",
              }}
            >
              {letter.paragraphs.map((p, idx) => (
                <div key={idx} className="relative group">
                  <textarea
                    value={p}
                    onChange={e => {
                      const updated = [...letter.paragraphs];
                      updated[idx] = e.target.value;
                      setLetter({ ...letter, paragraphs: updated });
                    }}
                    rows={Math.max(2, Math.ceil(p.length / 55))}
                    className="w-full bg-transparent resize-none outline-none leading-loose text-justify text-sm sm:text-base border-b border-transparent hover:border-black/20 focus:border-amber-600 transition-colors font-bangla"
                    style={{
                      textIndent: idx === 0 ? '2.5rem' : '0rem',
                      lineHeight: '2.1',
                      backgroundImage:
                        letterTheme === 'ruled-pad'
                          ? `linear-gradient(transparent, transparent 31px, ${paperStyle.ruledLine} 32px)`
                          : 'none',
                      backgroundSize: '100% 32px',
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Closing & Signature (ইতি) */}
            <div className="mt-8 flex justify-end relative z-10">
              <div className="text-right whitespace-pre-line text-sm sm:text-base leading-relaxed">
                <textarea
                  value={letter.closing}
                  onChange={e => setLetter({ ...letter, closing: e.target.value })}
                  rows={3}
                  className="bg-transparent text-right resize-none outline-none font-bold border-b border-transparent hover:border-black/20 focus:border-amber-600 transition-colors w-64 text-sm sm:text-base font-bangla"
                  style={{ color: letterTheme === 'blue-inland' ? '#1e3a8a' : '#451a03' }}
                />
              </div>
            </div>

            {/* Postscript (পুনশ্চ) */}
            {letter.postscript && (
              <div className="mt-6 pt-3 border-t border-current/15 text-xs sm:text-sm italic opacity-85 relative z-10 font-bangla">
                <input
                  type="text"
                  value={letter.postscript}
                  onChange={e => setLetter({ ...letter, postscript: e.target.value })}
                  className="w-full bg-transparent outline-none border-b border-transparent hover:border-black/20 focus:border-amber-600 transition-colors"
                />
              </div>
            )}

            {/* Vintage Postal Envelope Block (খামের নিচের অংশ) */}
            {showEnvelope && (
              <div
                className="mt-8 pt-5 border-t-2 border-dashed relative z-10 text-xs"
                style={{ borderColor: paperStyle.borderColor }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-[11px] tracking-wider uppercase opacity-75 flex items-center gap-1">
                    <Stamp className="w-3 h-3" />
                    ডাকঘরের খাম (Postal Cover Details)
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/10 font-mono">
                    AIR MAIL • পর পরবিয়ন
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* From / প্রেরক */}
                  <div className="p-3 rounded border border-black/15 bg-black/5 whitespace-pre-line">
                    <span className="font-bold text-[10px] block opacity-75 text-amber-800">
                      [প্রেরক / FROM]
                    </span>
                    <textarea
                      value={letter.envelope.sender}
                      onChange={e => {
                        const val = e.target.value;
                        setLetter({
                          ...letter,
                          envelope: { ...letter.envelope, sender: val },
                        });
                        setHasUserEditedSender(true);
                      }}
                      rows={3}
                      className="w-full bg-transparent resize-none outline-none text-xs font-bangla mt-1"
                    />
                  </div>

                  {/* To / প্রাপক */}
                  <div className="p-3 rounded border border-black/15 bg-black/5 whitespace-pre-line relative">
                    <span className="font-bold text-[10px] block opacity-75 text-amber-800">
                      [প্রাপক / TO]
                    </span>
                    <textarea
                      value={letter.envelope.receiver}
                      onChange={e => {
                        const val = e.target.value;
                        setLetter({
                          ...letter,
                          envelope: { ...letter.envelope, receiver: val },
                        });
                        setHasUserEditedReceiver(true);
                      }}
                      rows={3}
                      className="w-full bg-transparent resize-none outline-none text-xs font-bangla mt-1 font-semibold"
                    />
                    {/* Postal PIN Code Boxes */}
                    <div className="flex items-center gap-1 mt-2">
                      <span className="text-[9px] opacity-75 mr-1">পিন / কোড:</span>
                      {['১', '০', '০', '০'].map((c, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 border border-black/30 flex items-center justify-center font-mono text-[9px] bg-white/40"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div
          className="px-4 py-3 border-t flex flex-wrap items-center justify-between gap-3 select-none shrink-0 font-bangla chiti-screen-only"
          style={{
            backgroundColor: theme.headerBg,
            borderColor: theme.keyBorder,
          }}
        >
          {/* Left: Save & Export Suite */}
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Word Document Export */}
            <button
              id="chiti-save-doc-btn"
              onClick={handleSaveDoc}
              className="px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 transition-all hover:bg-white/10 hover:border-amber-400 active:scale-95 cursor-pointer font-medium"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.keyBorder,
                color: theme.keyText,
              }}
              title="Microsoft Word বা Google Docs-এ খোলার জন্য সেভ করুন"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Word (.doc) সেভ</span>
            </button>

            {/* Plain Text Export */}
            <button
              id="chiti-save-txt-btn"
              onClick={handleSaveTxt}
              className="px-2.5 py-1.5 rounded-xl border text-xs flex items-center gap-1 transition-all hover:bg-white/10 active:scale-95 cursor-pointer opacity-80 hover:opacity-100"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.keyBorder,
                color: theme.keyText,
              }}
            >
              <FileText className="w-3.5 h-3.5 text-stone-400" />
              <span>.txt</span>
            </button>

            {/* Copy text */}
            <button
              onClick={handleCopyText}
              className="px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 transition-colors hover:bg-white/10 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.keyBorder,
                color: theme.keyText,
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'কপি হয়েছে' : 'কপি'}</span>
            </button>
          </div>

          {/* Right: Print / PDF & Close */}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl border text-xs font-medium cursor-pointer hover:bg-white/10 transition-colors"
              style={{ borderColor: theme.keyBorder, color: theme.keyText }}
            >
              বন্ধ করুন
            </button>

            <button
              id="chiti-likhun-print-pdf-btn"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-stone-950 border border-amber-300"
            >
              <Printer className="w-4 h-4 text-stone-950" />
              <span>চিঠি লিখুন PDF (প্রিন্ট / সেভ)</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
