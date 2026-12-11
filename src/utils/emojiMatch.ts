import { EMOJI_COLLECTION } from '../data/emojis';
import { EmojiItem } from '../types';

// English query stemmer and synonym expansion map
const ENGLISH_SYNONYMS: Record<string, string[]> = {
  love: ['heart', 'crush', 'kiss', 'bhalobasha', 'ador', 'romantic'],
  like: ['thumbs up', 'approve', 'good'],
  dislike: ['thumbs down', 'bad', 'no'],
  sad: ['cry', 'tears', 'unhappy', 'depressed', 'crying'],
  happy: ['smile', 'grin', 'joy', 'excited', 'laugh'],
  smile: ['happy', 'grin', 'joy', 'cheer'],
  laugh: ['haha', 'lmao', 'rofl', 'funny', 'joy', 'tears of joy'],
  cry: ['sad', 'tears', 'sob', 'crying'],
  food: ['eat', 'hungry', 'meal', 'delicious', 'yum', 'snack'],
  tea: ['cha', 'cup', 'coffee', 'hot', 'beverage'],
  coffee: ['tea', 'cup', 'cafe', 'espresso'],
  money: ['cash', 'dollar', 'taka', 'rich', 'wealth', 'bank'],
  taka: ['money', 'cash', 'currency', 'bdt', 'poisha'],
  fire: ['hot', 'flame', 'lit', 'burn', 'agun'],
  cool: ['sunglasses', 'chill', 'cold', 'ice', 'awesome'],
  cat: ['kitten', 'meow', 'biral', 'pet'],
  dog: ['puppy', 'bark', 'kukur', 'pet'],
  flower: ['rose', 'lotus', 'shapla', 'ful', 'garden', 'bloom'],
  rose: ['flower', 'love', 'red', 'ful'],
  car: ['vehicle', 'drive', 'auto', 'gari', 'transport'],
  flag: ['country', 'bangladesh', 'desh', 'potaka'],
  star: ['night', 'tara', 'glow', 'shine', 'magic'],
  sun: ['sunny', 'morning', 'shurjo', 'bright', 'hot'],
  moon: ['night', 'chand', 'crescent', 'sleep'],
  music: ['song', 'gaan', 'audio', 'headphone', 'guitar', 'flute'],
  book: ['read', 'study', 'boi', 'school', 'learn'],
  work: ['laptop', 'computer', 'office', 'code', 'kaj'],
  phone: ['mobile', 'call', 'smartphone', 'dial'],
  bd: ['bangladesh', 'flag', 'dhaka', 'desh'],
  bangladesh: ['flag', 'bd', 'taka', 'lotus', 'shapla', 'desh'],
  pray: ['folded hands', 'dua', 'namaz', 'monajat', 'thanks'],
  thanks: ['pray', 'folded hands', 'dhonnobad', 'shukriya'],
  party: ['celebrate', 'dance', 'cake', 'balloon', 'confetti'],
  sleep: ['tired', 'night', 'zzz', 'bed', 'rest'],
  angry: ['mad', 'rage', 'gussa', 'fire'],
  water: ['ocean', 'sea', 'rain', 'pani', 'drop'],
  rain: ['water', 'cloud', 'umbrella', 'brishti'],
};

// Generates expanded search terms for English and Banglish queries
export function expandSearchTerms(rawQuery: string): string[] {
  const q = rawQuery.toLowerCase().trim();
  if (!q) return [];

  const terms = new Set<string>([q]);

  // Remove common English suffixes
  if (q.endsWith('ing') && q.length > 5) {
    terms.add(q.slice(0, -3));
    terms.add(q.slice(0, -3) + 'e');
  }
  if (q.endsWith('ies') && q.length > 4) {
    terms.add(q.slice(0, -3) + 'y');
  }
  if (q.endsWith('es') && q.length > 4) {
    terms.add(q.slice(0, -2));
  }
  if (q.endsWith('s') && q.length > 3) {
    terms.add(q.slice(0, -1));
  }
  if (q.endsWith('ed') && q.length > 4) {
    terms.add(q.slice(0, -2));
  }

  // Add synonyms
  for (const [key, syns] of Object.entries(ENGLISH_SYNONYMS)) {
    if (q === key || q.startsWith(key) || key.startsWith(q)) {
      terms.add(key);
      syns.forEach(s => terms.add(s));
    }
  }

  return Array.from(terms);
}

// Search all emojis in English or Bengali
export function searchEmojis(query: string, limit = 60): EmojiItem[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return EMOJI_COLLECTION.slice(0, limit);

  const searchTerms = expandSearchTerms(clean);

  // Score matches: exact matches first, then keyword matches, then partial
  const scored: { item: EmojiItem; score: number }[] = [];

  for (const item of EMOJI_COLLECTION) {
    const name = item.name.toLowerCase();
    const bnName = item.bnName.toLowerCase();
    const cat = item.category.toLowerCase();
    const keywords = item.keywords.map(k => k.toLowerCase());

    let highestScore = 0;

    for (const term of searchTerms) {
      if (item.emoji === term) {
        highestScore = Math.max(highestScore, 100);
      } else if (name === term) {
        highestScore = Math.max(highestScore, 90);
      } else if (keywords.includes(term)) {
        highestScore = Math.max(highestScore, 80);
      } else if (name.startsWith(term)) {
        highestScore = Math.max(highestScore, 70);
      } else if (keywords.some(k => k.startsWith(term))) {
        highestScore = Math.max(highestScore, 60);
      } else if (name.includes(term)) {
        highestScore = Math.max(highestScore, 50);
      } else if (keywords.some(k => k.includes(term))) {
        highestScore = Math.max(highestScore, 40);
      } else if (bnName.includes(term) || cat.includes(term)) {
        highestScore = Math.max(highestScore, 30);
      }
    }

    if (highestScore > 0) {
      scored.push({ item, score: highestScore });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(s => s.item);
}

// Quick emoji suggestions for the predictive bar when typing words
export function getPredictiveEmojis(activeQuery: string, limit = 4): EmojiItem[] {
  const q = activeQuery.trim().toLowerCase();
  if (q.length < 2) return [];

  return searchEmojis(q, limit);
}
