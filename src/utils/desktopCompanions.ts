import { buildZipBlob, triggerFileDownload } from './zipBuilder';
import { COMMON_BANGLA_WORDS } from '../data/banglaDictionary';

export type DesktopShortcutChoice = 'F12' | 'CtrlShiftSpace';

function buildExtensionContentJs(shortcut: DesktopShortcutChoice): string {
  const isF12 = shortcut === 'F12';
  const shortcutLabel = isF12 ? 'F12' : 'Ctrl+Shift+Space';

  return `(() => {
  if (window.__BANGKEY_EXT_LOADED__) return;
  window.__BANGKEY_EXT_LOADED__ = true;

  const SHORTCUT_MODE = ${JSON.stringify(shortcut)};
  const SHORTCUT_LABEL = ${JSON.stringify(shortcutLabel)};

  // High-frequency Bangla word bank for instant phonetic matches
  const WORD_MAP = {
    ami: ['আমি', 'আমী'],
    amar: ['আমার', 'আমার'],
    amader: ['আমাদের'],
    tumi: ['তুমি'],
    tomar: ['তোমার'],
    tomake: ['তোমাকে'],
    apni: ['আপনি'],
    apnar: ['আপনার'],
    apnake: ['আপনাকে'],
    bangla: ['বাংলা'],
    bangladesh: ['বাংলাদেশ'],
    bhalo: ['ভালো', 'ভাল'],
    valo: ['ভালো', 'ভাল'],
    bhalobashi: ['ভালোবাসি'],
    valobashi: ['ভালোবাসি'],
    kemon: ['কেমন'],
    acho: ['আছো', 'আছ'],
    achen: ['আছেন'],
    achi: ['আছি'],
    dhonnobad: ['ধন্যবাদ'],
    shuvo: ['শুভ'],
    sokal: ['সকাল'],
    bikal: ['বিকাল'],
    ratri: ['রাত্রি'],
    raat: ['রাত'],
    din: ['দিন'],
    aaj: ['আজ'],
    aj: ['আজ'],
    kal: ['কাল'],
    ekhon: ['এখন'],
    takhon: ['তখন'],
    kokhon: ['কখন'],
    kothay: ['কোথায়'],
    keno: ['কেন'],
    ki: ['কি', 'কী'],
    ke: ['কে'],
    kintu: ['কিন্তু'],
    ebong: ['এবং'],
    ar: ['আর'],
    tobe: ['তবে'],
    jodi: ['যদি'],
    tahole: ['তাহলে'],
    hobe: ['হবে'],
    hoyeche: ['হয়েছে'],
    korchi: ['করছি'],
    korbo: ['করবো'],
    korte: ['করতে'],
    kore: ['করে'],
    kora: ['করা'],
    jabo: ['যাবো'],
    jacchi: ['যাচ্ছি'],
    aschi: ['আসছি'],
    ashbo: ['আসবো'],
    dekha: ['দেখা'],
    kotha: ['কথা'],
    boli: ['বলি'],
    bolchi: ['বলছি'],
    bujhte: ['বুঝতে'],
    parchi: ['পারছি'],
    na: ['না'],
    ha: ['হ্যাঁ', 'হা'],
    hya: ['হ্যাঁ'],
    thik: ['ঠিক'],
    ache: ['আছে'],
    nei: ['নেই'],
    khub: ['খুব'],
    sundor: ['সুন্দর'],
    shundor: ['সুন্দর'],
    onek: ['অনেক'],
    sob: ['সব'],
    shob: ['সব'],
    sobai: ['সবাই'],
    manush: ['মানুষ'],
    desh: ['দেশ'],
    sonar: ['সোনার'],
    shonar: ['সোনার'],
    bari: ['বাড়ি'],
    ghor: ['ঘর'],
    kaj: ['কাজ'],
    somoy: ['সময়'],
    shomoy: ['সময়'],
    mon: ['মন'],
    chokh: ['চোখ'],
    bondhu: ['বন্ধু'],
    bhai: ['ভাই'],
    vai: ['ভাই'],
    apu: ['আপু'],
    baba: ['বাবা'],
    ma: ['মা'],
    maa: ['মা'],
    khawa: ['খাওয়া'],
    pani: ['পানি'],
    jol: ['জল'],
    boi: ['বই'],
    likha: ['লিখা'],
    lekha: ['লেখা'],
    pora: ['পড়া'],
    school: ['স্কুল'],
    college: ['কলেজ'],
    office: ['অফিস'],
    dhaka: ['ঢাকা'],
    chittagong: ['চট্টগ্রাম'],
    sylhet: ['সিলেট'],
    assalamu: ['আসসালামু'],
    alaikum: ['আলাইকুম'],
    salam: ['সালাম'],
    inshallah: ['ইনশাআল্লাহ'],
    alhamdulillah: ['আলহামদুলিল্লাহ'],
    mashallah: ['মাশাআল্লাহ'],
    subhanallah: ['সুবহানাল্লাহ'],
    khoda: ['খোদা'],
    hafez: ['হাফেজ'],
    biday: ['বিদায়'],
    maaf: ['মাফ'],
    dukkhito: ['দুঃখিত'],
    proyojon: ['প্রয়োজন'],
    dorkar: ['দরকার'],
    sahajjo: ['সাহায্য'],
    shahajjo: ['সাহায্য'],
    shikkha: ['শিক্ষা'],
    biggan: ['বিজ্ঞান'],
    projukti: ['প্রযুক্তি'],
    computer: ['কম্পিউটার'],
    mobile: ['মোবাইল'],
    internet: ['ইন্টারনেট'],
    chiti: ['চিঠি'],
    kobita: ['কবিতা'],
    gaan: ['গান'],
    golpo: ['গল্প'],
    bhor: ['ভোর'],
    bristi: ['বৃষ্টি'],
    brishti: ['বৃষ্টি'],
    akash: ['আকাশ'],
    chand: ['চাঁদ'],
    surjo: ['সূর্য'],
    shurjo: ['সূর্য'],
    ful: ['ফুল'],
    phul: ['ফুল'],
    pakhi: ['পাখি'],
    nodi: ['নদী'],
    khabar: ['খাবার'],
    taka: ['টাকা'],
  };

  // Avro-compatible Phonetic Transliteration Engine
  const PATTERNS = [
    ['bh', 'ভ'], ['ph', 'ফ'], ['th', 'থ'], ['Th', 'ঠ'], ['dh', 'ধ'], ['Dh', 'ঢ'],
    ['kh', 'খ'], ['gh', 'ঘ'], ['ch', 'চ'], ['Ch', 'ছ'], ['jh', 'ঝ'], ['sh', 'শ'],
    ['Sh', 'ষ'], ['ng', 'ং'], ['Ng', 'ঙ'], ['nk', 'ঙ্ক'], ['kkh', 'ক্ষ'], ['kSh', 'ক্ষ'],
    ['jny', 'জ্ঞ'], ['gg', 'জ্ঞ'], ['nd', 'ন্দ'], ['nt', 'ন্ত'], ['st', 'স্ত'], ['sp', 'স্প'],
    ['tr', 'ত্র'], ['pr', 'প্র'], ['kr', 'ক্র'], ['gr', 'গ্র'], ['br', 'ব্র'], ['dr', 'দ্র'],
    ['ou', 'ৌ', 'ঔ'], ['OI', 'ৈ', 'ঐ'], ['oi', 'ৈ', 'ঐ'], ['oo', 'ূ', 'ঊ'],
    ['ee', 'ী', 'ঈ'], ['aa', 'া', 'আ'], ['ri', 'ৃ', 'ঋ'], ['rri', 'ৃ', 'ঋ'],
    ['T', 'ট'], ['D', 'ড'], ['R', 'ড়'], ['N', 'ণ'], ['S', 'ষ'], ['O', 'ও'],
    ['k', 'ক'], ['g', 'গ'], ['c', 'চ'], ['j', 'জ'], ['t', 'ত'], ['d', 'দ'],
    ['n', 'ন'], ['p', 'প'], ['f', 'ফ'], ['b', 'ব'], ['v', 'ভ'], ['m', 'ম'],
    ['z', 'য'], ['r', 'র'], ['l', 'ল'], ['s', 'স'], ['h', 'হ'], ['y', 'য়'],
    ['w', 'ও'], ['q', 'ক'], ['x', 'ক্স'],
    ['a', 'া', 'আ'], ['i', 'ি', 'ই'], ['I', 'ী', 'ঈ'], ['u', 'ু', 'উ'],
    ['U', 'ূ', 'ঊ'], ['e', 'ে', 'এ'], ['o', 'ো', 'অ'],
    ['^', 'ঁ'], [':', 'ঃ'],
  ];

  const VOWEL_CHARS = new Set(['a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'U']);

  function transliterate(input) {
    if (!input) return '';
    let out = '';
    let i = 0;
    let prevWasConsonant = false;

    while (i < input.length) {
      let matched = false;
      for (let len = 3; len >= 1; len--) {
        if (i + len > input.length) continue;
        const sub = input.slice(i, i + len);
        const rule = PATTERNS.find(p => p[0] === sub);
        if (rule) {
          if (rule.length === 3) {
            // Vowel / Kar
            if (prevWasConsonant) {
              if (sub === 'o' && i > 0) {
                // Inherent 'o' or o-kar at end
                out += (i + len === input.length) ? 'ো' : '';
              } else {
                out += rule[1];
              }
            } else {
              out += (sub === 'a' && i === 0 && input.length > 1 && !input.startsWith('aa')) ? 'অ' : rule[2];
            }
            prevWasConsonant = false;
          } else {
            // Consonant or conjunct
            if (sub === 'o') {
              out += prevWasConsonant ? '' : 'অ';
              prevWasConsonant = false;
            } else {
              out += rule[1];
              prevWasConsonant = !['ং', 'ঁ', 'ঃ', 'ও'].includes(rule[1]);
            }
          }
          i += len;
          matched = true;
          break;
        }
      }
      if (!matched) {
        const ch = input[i];
        out += ch;
        prevWasConsonant = !VOWEL_CHARS.has(ch) && /[a-zA-Z]/.test(ch);
        i += 1;
      }
    }
    return out;
  }

  function getCandidates(buf) {
    if (!buf) return [];
    const lower = buf.toLowerCase();
    const list = [];
    const seen = new Set();
    const push = w => {
      if (w && !seen.has(w)) {
        seen.add(w);
        list.push(w);
      }
    };

    if (WORD_MAP[lower]) {
      WORD_MAP[lower].forEach(push);
    }
    // Prefix matches
    for (const [k, vals] of Object.entries(WORD_MAP)) {
      if (k.startsWith(lower) && k !== lower) {
        vals.forEach(push);
        if (list.length >= 4) break;
      }
    }
    push(transliterate(buf));
    push(buf);
    return list.slice(0, 5);
  }

  // State
  let isBangla = true;
  let buffer = '';
  let activeEl = null;
  let highlighted = 0;

  // Create Floating Candidate Bar & Status Pill
  const badge = document.createElement('button');
  badge.id = 'bangkey-ext-badge';
  badge.type = 'button';
  badge.title = 'Click or press ' + SHORTCUT_LABEL + ' to switch language';
  document.documentElement.appendChild(badge);

  const popup = document.createElement('div');
  popup.id = 'bangkey-ext-popup';
  popup.style.display = 'none';
  document.documentElement.appendChild(popup);

  function updateBadge() {
    badge.className = isBangla ? 'bangkey-on' : 'bangkey-off';
    badge.innerHTML = isBangla
      ? '<span class="bk-dot"></span><span>BangKey: <strong>বাংলা</strong></span><span class="bk-key">' + SHORTCUT_LABEL + '</span>'
      : '<span class="bk-dot"></span><span>BangKey: <strong>EN</strong></span><span class="bk-key">' + SHORTCUT_LABEL + '</span>';
  }

  function flashHud() {
    badge.classList.add('bk-pulse');
    setTimeout(() => badge.classList.remove('bk-pulse'), 280);
  }

  badge.addEventListener('click', () => {
    toggleBangla();
  });

  // Sync with extension popup storage
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['bangkeyEnabled'], res => {
      if (typeof res.bangkeyEnabled === 'boolean') {
        isBangla = res.bangkeyEnabled;
      }
      updateBadge();
    });
    chrome.storage.onChanged.addListener(changes => {
      if (changes.bangkeyEnabled) {
        isBangla = !!changes.bangkeyEnabled.newValue;
        if (!isBangla) clearBuffer();
        updateBadge();
      }
    });
  } else {
    updateBadge();
  }

  function setStoredEnabled(val) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ bangkeyEnabled: val });
    }
  }

  function isEditable(el) {
    if (!el) return false;
    const tag = el.tagName;
    if (tag === 'TEXTAREA') return !el.readOnly && !el.disabled;
    if (tag === 'INPUT') {
      const t = (el.type || 'text').toLowerCase();
      return ['text', 'search', 'email', 'url', 'tel'].includes(t) && !el.readOnly && !el.disabled;
    }
    return !!el.isContentEditable;
  }

  function insertText(el, text) {
    if (!el || !text) return;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      const start = el.selectionStart ?? el.value.length;
      const end = el.selectionEnd ?? el.value.length;
      el.value = el.value.slice(0, start) + text + el.value.slice(end);
      const pos = start + text.length;
      el.selectionStart = pos;
      el.selectionEnd = pos;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (el.isContentEditable) {
      el.focus();
      const inserted = document.execCommand && document.execCommand('insertText', false, text);
      if (!inserted) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          range.deleteContents();
          const node = document.createTextNode(text);
          range.insertNode(node);
          range.setStartAfter(node);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
    }
  }

  function positionPopup(el) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let top = rect.bottom + 6;
    let left = rect.left;

    if (el.isContentEditable) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const r = sel.getRangeAt(0).getBoundingClientRect();
        if (r && (r.width > 0 || r.height > 0 || r.top > 0)) {
          top = r.bottom + 8;
          left = r.left;
        }
      }
    }

    if (top + 60 > window.innerHeight) {
      top = Math.max(8, rect.top - 52);
    }
    left = Math.max(8, Math.min(window.innerWidth - 280, left));
    popup.style.top = top + 'px';
    popup.style.left = left + 'px';
  }

  function renderPopup() {
    if (!buffer || !activeEl) {
      popup.style.display = 'none';
      return;
    }
    const cands = getCandidates(buffer);
    highlighted = Math.max(0, Math.min(highlighted, cands.length - 1));
    positionPopup(activeEl);
    popup.style.display = 'flex';
    popup.innerHTML =
      '<div class="bk-raw">' + buffer + '</div>' +
      cands
        .map(
          (w, idx) =>
            '<button type="button" class="bk-cand ' +
            (idx === highlighted ? 'bk-active' : '') +
            '" data-idx="' +
            idx +
            '"><span class="bk-num">' +
            (idx + 1) +
            '</span>' +
            w +
            '</button>'
        )
        .join('');
  }

  popup.addEventListener('mousedown', e => {
    e.preventDefault();
    const btn = e.target.closest('.bk-cand');
    if (btn && activeEl) {
      const idx = parseInt(btn.getAttribute('data-idx') || '0', 10);
      const cands = getCandidates(buffer);
      const chosen = cands[idx] || transliterate(buffer);
      commitWord(chosen + ' ');
    }
  });

  function clearBuffer() {
    buffer = '';
    highlighted = 0;
    popup.style.display = 'none';
  }

  function commitWord(textToCommit) {
    if (activeEl && textToCommit) {
      insertText(activeEl, textToCommit);
    }
    clearBuffer();
  }

  function toggleBangla() {
    if (buffer && activeEl) {
      const cands = getCandidates(buffer);
      commitWord(cands[highlighted] || transliterate(buffer));
    }
    isBangla = !isBangla;
    setStoredEnabled(isBangla);
    updateBadge();
    flashHud();
  }

  function matchesToggleShortcut(e) {
    if (SHORTCUT_MODE === 'F12') {
      return e.key === 'F12' && !e.ctrlKey && !e.altKey && !e.metaKey;
    }
    return e.ctrlKey && e.shiftKey && (e.code === 'Space' || e.key === ' ');
  }

  document.addEventListener(
    'keydown',
    e => {
      if (matchesToggleShortcut(e)) {
        e.preventDefault();
        e.stopPropagation();
        toggleBangla();
        return;
      }

      if (!isBangla) return;

      const target = document.activeElement;
      if (!isEditable(target)) return;
      activeEl = target;

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      // Typing phonetic letters
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        buffer += e.key;
        highlighted = 0;
        renderPopup();
        return;
      }

      // Active buffer controls
      if (buffer.length > 0) {
        const cands = getCandidates(buffer);

        if (e.key === 'Backspace') {
          e.preventDefault();
          e.stopPropagation();
          buffer = buffer.slice(0, -1);
          highlighted = 0;
          renderPopup();
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          clearBuffer();
          return;
        }
        if (e.key === 'ArrowRight' || e.key === 'Tab') {
          e.preventDefault();
          e.stopPropagation();
          highlighted = (highlighted + 1) % cands.length;
          renderPopup();
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          e.stopPropagation();
          highlighted = (highlighted - 1 + cands.length) % cands.length;
          renderPopup();
          return;
        }
        if (/^[1-5]$/.test(e.key)) {
          const idx = parseInt(e.key, 10) - 1;
          if (cands[idx]) {
            e.preventDefault();
            e.stopPropagation();
            commitWord(cands[idx] + ' ');
            return;
          }
        }
        if (e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          commitWord((cands[highlighted] || transliterate(buffer)) + ' ');
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          commitWord(cands[highlighted] || transliterate(buffer));
          return;
        }
        if (e.key === '.') {
          e.preventDefault();
          e.stopPropagation();
          commitWord((cands[highlighted] || transliterate(buffer)) + '। ');
          return;
        }
        if (',?!;:'.includes(e.key)) {
          e.preventDefault();
          e.stopPropagation();
          commitWord((cands[highlighted] || transliterate(buffer)) + e.key + ' ');
          return;
        }
      } else {
        // Standalone punctuation
        if (e.key === '.') {
          e.preventDefault();
          e.stopPropagation();
          insertText(activeEl, '।');
          return;
        }
        if (e.key === '$') {
          e.preventDefault();
          e.stopPropagation();
          insertText(activeEl, '৳');
          return;
        }
      }
    },
    true
  );

  document.addEventListener('blur', () => {
    setTimeout(() => {
      if (buffer && activeEl) {
        const cands = getCandidates(buffer);
        commitWord(cands[highlighted] || transliterate(buffer));
      }
    }, 120);
  }, true);
})();
`;
}

const EXTENSION_CONTENT_CSS = `#bangkey-ext-badge {
  position: fixed;
  bottom: 14px;
  right: 14px;
  z-index: 2147483646;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border-radius: 999px;
  font-family: 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  transition: transform 0.15s ease, opacity 0.2s ease, background 0.2s ease;
  opacity: 0.88;
}
#bangkey-ext-badge:hover { opacity: 1; transform: translateY(-1px); }
#bangkey-ext-badge.bk-pulse { transform: scale(1.08); opacity: 1; }
#bangkey-ext-badge.bangkey-on { background: rgba(15, 23, 42, 0.92); color: #f8fafc; border-color: rgba(56, 189, 248, 0.55); }
#bangkey-ext-badge.bangkey-off { background: rgba(30, 41, 59, 0.72); color: #94a3b8; }
#bangkey-ext-badge .bk-dot { width: 7px; height: 7px; border-radius: 50%; background: #64748b; }
#bangkey-ext-badge.bangkey-on .bk-dot { background: #38bdf8; }
#bangkey-ext-badge .bk-key {
  font-size: 10px;
  font-family: ui-monospace, monospace;
  padding: 2px 5px;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.12);
}

#bangkey-ext-popup {
  position: fixed;
  z-index: 2147483647;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 8px;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.95);
  border: 1px solid rgba(56, 189, 248, 0.45);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.48);
  backdrop-filter: blur(16px);
  font-family: 'Hind Siliguri', 'Segoe UI', system-ui, sans-serif;
}
#bangkey-ext-popup .bk-raw {
  font-family: ui-monospace, monospace;
  font-size: 11px;
  color: #38bdf8;
  padding: 2px 6px;
  border-right: 1px solid rgba(255, 255, 255, 0.14);
  margin-right: 2px;
}
#bangkey-ext-popup .bk-cand {
  border: 1px solid transparent;
  background: transparent;
  color: #f1f5f9;
  font-size: 14px;
  padding: 3px 8px;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
#bangkey-ext-popup .bk-cand:hover { background: rgba(255, 255, 255, 0.1); }
#bangkey-ext-popup .bk-cand.bk-active {
  background: rgba(56, 189, 248, 0.22);
  border-color: rgba(56, 189, 248, 0.65);
  color: #ffffff;
  font-weight: 700;
}
#bangkey-ext-popup .bk-num {
  font-size: 10px;
  opacity: 0.6;
  font-family: ui-monospace, monospace;
}
`;

export function downloadChromeExtensionZip(shortcut: DesktopShortcutChoice = 'F12'): void {
  const shortcutLabel = shortcut === 'F12' ? 'F12' : 'Ctrl+Shift+Space';

  const manifest = JSON.stringify(
    {
      manifest_version: 3,
      name: 'BangKey Bangla Phonetic Everywhere',
      version: '2.0.0',
      description: `Type Bangla phonetically on any website (Facebook, WhatsApp Web, Gmail, Docs). Press ${shortcutLabel} to switch Bangla/English.`,
      permissions: ['storage'],
      action: {
        default_popup: 'popup.html',
        default_title: 'BangKey Bangla Keyboard',
      },
      content_scripts: [
        {
          matches: ['<all_urls>'],
          js: ['content.js'],
          css: ['content.css'],
          run_at: 'document_idle',
        },
      ],
    },
    null,
    2
  );

  const popupHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <style>
    body { width: 250px; margin: 0; padding: 14px; background: #0f172a; color: #f8fafc; font-family: 'Segoe UI', system-ui, sans-serif; }
    h1 { font-size: 15px; margin: 0 0 4px; display: flex; align-items: center; justify-content: space-between; }
    p { font-size: 12px; color: #94a3b8; margin: 0 0 12px; }
    button { width: 100%; padding: 9px 12px; border-radius: 10px; border: 0; font-weight: 700; font-size: 13px; cursor: pointer; }
    .on { background: #38bdf8; color: #082f49; }
    .off { background: #334155; color: #e2e8f0; }
    .tip { margin-top: 10px; font-size: 11px; color: #cbd5e1; background: rgba(255,255,255,0.06); padding: 8px; border-radius: 8px; line-height: 1.5; }
  </style>
</head>
<body>
  <h1>BangKey <span>${shortcutLabel}</span></h1>
  <p>যেকোনো ওয়েবসাইটে বাংলা ফনেটিক টাইপিং</p>
  <button id="toggleBtn" class="on">বাংলা চালু আছে</button>
  <div class="tip">
    • <strong>${shortcutLabel}</strong>: বাংলা ⇄ English<br/>
    • <strong>Space / 1–5</strong>: শব্দ বসান<br/>
    • <strong>.</strong> (ডট): দাঁড়ি (।)
  </div>
  <script src="popup.js"></script>
</body>
</html>`;

  const popupJs = `const btn = document.getElementById('toggleBtn');
function render(enabled) {
  btn.textContent = enabled ? 'বাংলা চালু আছে (বন্ধ করতে ক্লিক)' : 'English চালু (বাংলা চালু করতে ক্লিক)';
  btn.className = enabled ? 'on' : 'off';
}
chrome.storage.local.get(['bangkeyEnabled'], res => {
  const enabled = typeof res.bangkeyEnabled === 'boolean' ? res.bangkeyEnabled : true;
  render(enabled);
});
btn.addEventListener('click', () => {
  chrome.storage.local.get(['bangkeyEnabled'], res => {
    const next = !(typeof res.bangkeyEnabled === 'boolean' ? res.bangkeyEnabled : true);
    chrome.storage.local.set({ bangkeyEnabled: next }, () => render(next));
  });
});`;

  const readme = `BangKey Chrome / Edge Extension (100% Offline)
=================================================
How to install in 30 seconds:
1. Unzip this folder anywhere on your PC (e.g. Documents/BangKey-Extension).
2. Open Chrome or Edge and go to:  chrome://extensions  (or edge://extensions)
3. Turn ON "Developer mode" (top right), click "Load unpacked", and select the unzipped folder.

How to use:
- Go to Facebook, WhatsApp Web, Gmail, Google Docs, or any website.
- Press ${shortcutLabel} to switch between বাংলা and English anytime!
- Type phonetically (e.g. "ami banglay likhi") and press Space to commit.
`;

  const zipBlob = buildZipBlob([
    { name: 'manifest.json', content: manifest },
    { name: 'content.js', content: buildExtensionContentJs(shortcut) },
    { name: 'content.css', content: EXTENSION_CONTENT_CSS },
    { name: 'popup.html', content: popupHtml },
    { name: 'popup.js', content: popupJs },
    { name: 'README.txt', content: readme },
  ]);

  triggerFileDownload(zipBlob, `BangKey-Chrome-Extension-${shortcut}.zip`);
}

function quoteAhk(value: string): string {
  return `"${value.replaceAll('`', '``').replaceAll('"', '""')}"`;
}

function buildWindowsWordMap(): string {
  const words = new Map<string, string>();

  for (const entry of COMMON_BANGLA_WORDS) {
    words.set(entry.phonetic.toLowerCase(), entry.word);
    for (const variation of entry.variations ?? []) {
      words.set(variation.toLowerCase(), entry.word);
    }
  }

  return [...words]
    .map(([phonetic, word]) => `WordMap[${quoteAhk(phonetic)}] := ${quoteAhk(word)}`)
    .join('\n');
}

export function buildWindowsAhkCompanionScript(shortcut: DesktopShortcutChoice = 'F12'): string {
  const hotkeySyntax = shortcut === 'F12' ? 'F12' : '^+Space';
  const shortcutLabel = shortcut === 'F12' ? 'F12' : 'Ctrl+Shift+Space';

  return `#Requires AutoHotkey v2.0
#SingleInstance Force

; =====================================================================
; BangKey Windows Companion (100% Offline — No Server Required)
; Works in Microsoft Word, WhatsApp Desktop, Notepad, Excel, Chrome!
; Toggle Bangla <-> English anywhere on Windows with: ${shortcutLabel}
; =====================================================================

global BangKeyActive := false
global TypingBuffer := ""
global Hook := ""
global BangKeyGlobalVoiceActive := false
global BangKeyVoiceTarget := 0
global BangKeyVoiceTargetRestored := false
global BangKeyVoiceRestoreBangla := false
; Keep these in sync with the current-user Windows installer layout.
global BangKeyUrl := "http://127.0.0.1:3000/"
global BangKeyLauncherPath := EnvGet("LOCALAPPDATA") "\\BangKey\\Launch-BangKey.vbs"

global WordMap := Map()
${buildWindowsWordMap()}

ShowHud(msg, duration := 1400) {
    ToolTip(msg)
    SetTimer(() => ToolTip(), -duration)
}

RefreshTrayMode() {
    global BangKeyActive
    global A_TrayMenu, A_IconTip
    if (BangKeyActive) {
        A_TrayMenu.Check("বাংলা চালু")
        A_TrayMenu.Uncheck("English চালু")
        A_IconTip := "BangKey — বাংলা চালু"
    } else {
        A_TrayMenu.Uncheck("বাংলা চালু")
        A_TrayMenu.Check("English চালু")
        A_IconTip := "BangKey — English চালু"
    }
}

SetBanglaMode(*) {
    global BangKeyActive
    if (BangKeyActive)
        return
    BangKeyActive := true
    StartBanglaHook()
    RefreshTrayMode()
    ShowHud("BangKey: বাংলা চালু (${shortcutLabel} চাপলে English)")
}

SetEnglishMode(*) {
    global BangKeyActive
    if (!BangKeyActive)
        return
    StopBanglaHook()
    BangKeyActive := false
    RefreshTrayMode()
    ShowHud("BangKey: English (${shortcutLabel} চাপলে বাংলা)")
}

ToggleBangKeyMode(*) {
    global BangKeyActive
    if (BangKeyActive)
        SetEnglishMode()
    else
        SetBanglaMode()
}

OpenBangKey(*) {
    global BangKeyUrl, BangKeyLauncherPath
    if FileExist(BangKeyLauncherPath) {
        Run('wscript.exe "' BangKeyLauncherPath '"')
        return
    }
    if IsBangKeyServerReachable() {
        Run(BangKeyUrl)
        return
    }
    MsgBox("BangKey is not installed yet. Open the BangKey installer or setup guide, then try again.", "BangKey")
}

IsBangKeyServerReachable() {
    global BangKeyUrl
    try {
        request := ComObject("WinHttp.WinHttpRequest.5.1")
        request.SetTimeouts(250, 250, 250, 250)
        request.Open("GET", BangKeyUrl, false)
        request.Send()
        return request.Status >= 200 && request.Status < 400
    } catch {
        return false
    }
}

ToggleGlobalVoice(*) {
    global BangKeyGlobalVoiceActive
    if (BangKeyGlobalVoiceActive)
        StopGlobalVoice()
    else
        StartGlobalVoice()
}

StartGlobalVoice() {
    global BangKeyGlobalVoiceActive, BangKeyLauncherPath, BangKeyActive
    global BangKeyVoiceTarget, BangKeyVoiceTargetRestored, BangKeyVoiceRestoreBangla
    if (BangKeyGlobalVoiceActive)
        return

    BangKeyVoiceTarget := WinGetID("A")
    BangKeyVoiceTargetRestored := false
    BangKeyVoiceRestoreBangla := BangKeyActive
    if (BangKeyActive) {
        StopBanglaHook()
        BangKeyActive := false
        RefreshTrayMode()
    }

    BangKeyGlobalVoiceActive := true
    if FileExist(BangKeyLauncherPath) {
        Run('wscript.exe "' BangKeyLauncherPath '" --global-voice')
        SetTimer(PollGlobalVoice, 150)
        ShowHud("Bangla voice চালু হচ্ছে — মাইক্রোফোন অনুমতি দিন", 5000)
    } else {
        BangKeyGlobalVoiceActive := false
        ShowHud("BangKey ইনস্টল নেই — আগে Install/Repair করুন", 4000)
    }
}

StopGlobalVoice(*) {
    global BangKeyGlobalVoiceActive, BangKeyUrl, BangKeyVoiceTarget, BangKeyVoiceRestoreBangla, BangKeyActive
    if (!BangKeyGlobalVoiceActive)
        return
    BangKeyGlobalVoiceActive := false
    SetTimer(PollGlobalVoice, 0)
    try {
        request := ComObject("WinHttp.WinHttpRequest.5.1")
        request.SetTimeouts(300, 300, 300, 300)
        request.Open("POST", BangKeyUrl "api/desktop-voice/stop", false)
        request.Send("{}")
    }
    if (BangKeyVoiceRestoreBangla) {
        BangKeyActive := true
        StartBanglaHook()
        RefreshTrayMode()
        BangKeyVoiceRestoreBangla := false
    }
    if (BangKeyVoiceTarget && WinExist("ahk_id " BangKeyVoiceTarget))
        WinActivate("ahk_id " BangKeyVoiceTarget)
    ShowHud("Bangla voice বন্ধ", 1800)
}

PollGlobalVoice() {
    global BangKeyGlobalVoiceActive, BangKeyUrl, BangKeyVoiceTarget
    global BangKeyVoiceTargetRestored
    if (!BangKeyGlobalVoiceActive)
        return
    try {
        request := ComObject("WinHttp.WinHttpRequest.5.1")
        request.SetTimeouts(300, 300, 300, 300)
        request.Open("GET", BangKeyUrl "api/desktop-voice/next", false)
        request.Send()
        if (request.GetResponseHeader("X-BangKey-Voice-Active") = "0" && BangKeyVoiceTargetRestored) {
            StopGlobalVoice()
            return
        }
        if (request.GetResponseHeader("X-BangKey-Voice-Ready") = "1" && !BangKeyVoiceTargetRestored) {
            BangKeyVoiceTargetRestored := true
            if (BangKeyVoiceTarget && WinExist("ahk_id " BangKeyVoiceTarget))
                WinActivate("ahk_id " BangKeyVoiceTarget)
            ShowHud("শুনছি — বলুন, থামাতে Ctrl+Alt+V", 3000)
        }
        spokenText := request.ResponseText
        if (spokenText != "")
            SendText(spokenText)
    } catch {
        ; The local server may still be starting; the next timer tick will retry.
    }
}

InitializeBangKeyTray() {
    global A_TrayMenu
    A_TrayMenu.Delete()
    A_TrayMenu.Add("বাংলা চালু", SetBanglaMode)
    A_TrayMenu.Add("English চালু", SetEnglishMode)
    A_TrayMenu.Add()
    A_TrayMenu.Add("বাংলা ভয়েস টাইপিং (Ctrl+Alt+V)", ToggleGlobalVoice)
    A_TrayMenu.Add()
    A_TrayMenu.Add("Open BangKey", OpenBangKey)
    A_TrayMenu.Add()
    A_TrayMenu.Add("Exit BangKey", (*) => ExitApp())
    A_TrayMenu.Default := "Open BangKey"
    A_TrayMenu.ClickCount := 2
    RefreshTrayMode()
}

TransliterateBangla(str) {
    global WordMap
    if (str = "")
        return ""
    lower := StrLower(str)
    if WordMap.Has(lower)
        return WordMap[lower]

    static patterns := [
        ["kkh", "ক্ষ", 0], ["kSh", "ক্ষ", 0], ["jny", "জ্ঞ", 0], ["rri", "ৃ", 1, "ঋ"],
        ["bh", "ভ", 0], ["ph", "ফ", 0], ["th", "থ", 0], ["Th", "ঠ", 0],
        ["dh", "ধ", 0], ["Dh", "ঢ", 0], ["kh", "খ", 0], ["gh", "ঘ", 0],
        ["ch", "চ", 0], ["Ch", "ছ", 0], ["jh", "ঝ", 0], ["sh", "শ", 0],
        ["Sh", "ষ", 0], ["ng", "ং", 0], ["Ng", "ঙ", 0], ["nd", "ন্দ", 0],
        ["nt", "ন্ত", 0], ["st", "স্ত", 0], ["tr", "ত্র", 0], ["pr", "প্র", 0],
        ["kr", "ক্র", 0], ["gr", "গ্র", 0], ["br", "ব্র", 0], ["dr", "দ্র", 0],
        ["ou", "ৌ", 1, "ঔ"], ["oi", "ৈ", 1, "ঐ"], ["OI", "ৈ", 1, "ঐ"],
        ["oo", "ূ", 1, "ঊ"], ["ee", "ী", 1, "ঈ"], ["aa", "া", 1, "আ"],
        ["ri", "ৃ", 1, "ঋ"],
        ["T", "ট", 0], ["D", "ড", 0], ["R", "ড়", 0], ["N", "ণ", 0], ["S", "ষ", 0], ["O", "ও", 0],
        ["k", "ক", 0], ["g", "গ", 0], ["c", "চ", 0], ["j", "জ", 0], ["t", "ত", 0],
        ["d", "দ", 0], ["n", "ন", 0], ["p", "প", 0], ["f", "ফ", 0], ["b", "ব", 0],
        ["v", "ভ", 0], ["m", "ম", 0], ["z", "য", 0], ["r", "র", 0], ["l", "ল", 0],
        ["s", "স", 0], ["h", "হ", 0], ["y", "য়", 0], ["w", "ও", 0], ["q", "ক", 0], ["x", "ক্স", 0],
        ["a", "া", 1, "আ"], ["i", "ি", 1, "ই"], ["I", "ী", 1, "ঈ"],
        ["u", "ু", 1, "উ"], ["U", "ূ", 1, "ঊ"], ["e", "ে", 1, "এ"], ["o", "ো", 1, "অ"]
    ]

    out := ""
    i := 1
    lenStr := StrLen(str)
    prevCons := false

    while (i <= lenStr) {
        matched := false
        for pat in patterns {
            pLen := StrLen(pat[1])
            if (i + pLen - 1 <= lenStr && SubStr(str, i, pLen) == pat[1]) {
                if (pat[3] = 1) {
                    if (prevCons) {
                        if (pat[1] == "o") {
                            out .= (i + pLen - 1 = lenStr) ? "ো" : ""
                        } else {
                            out .= pat[2]
                        }
                    } else {
                        out .= (pat[1] == "a" && i = 1 && lenStr > 1) ? "অ" : pat[4]
                    }
                    prevCons := false
                } else {
                    out .= pat[2]
                    prevCons := (pat[2] != "ং" && pat[2] != "ও")
                }
                i += pLen
                matched := true
                break
            }
        }
        if (!matched) {
            out .= SubStr(str, i, 1)
            prevCons := false
            i += 1
        }
    }
    return out
}

CommitBuffer(suffix := "") {
    global TypingBuffer
    if (TypingBuffer != "") {
        bangla := TransliterateBangla(TypingBuffer)
        TypingBuffer := ""
        ToolTip()
        SendText(bangla . suffix)
    } else if (suffix != "") {
        SendText(suffix)
    }
}

StartBanglaHook() {
    global Hook, TypingBuffer
    TypingBuffer := ""
    ; Text is hidden by default. This is what prevents English keystrokes leaking into the app.
    Hook := InputHook("L0")
    ; Observe non-text keys, but let normal navigation and shortcuts continue to the app.
    Hook.KeyOpt("{All}", "+N-S")
    ; BangKey consumes these keys so it can commit or edit its phonetic buffer.
    Hook.KeyOpt("{Space}{Enter}{Backspace}{Escape}", "+NS")
    Hook.OnChar := OnBangKeyChar
    Hook.OnKeyDown := OnBangKeyDown
    Hook.Start()
}

StopBanglaHook() {
    global Hook, TypingBuffer
    CommitBuffer("")
    if IsObject(Hook) {
        Hook.Stop()
        Hook := ""
    }
    ToolTip()
}

OnBangKeyChar(ih, ch) {
    global TypingBuffer
    if RegExMatch(ch, "^[a-zA-Z]$") {
        TypingBuffer .= ch
        ToolTip(TypingBuffer . " ➔ " . TransliterateBangla(TypingBuffer))
    } else if (ch = ".") {
        CommitBuffer("। ")
    } else {
        ; Commit before punctuation, digits, or other printable input so ordering stays natural.
        CommitBuffer("")
        SendText(ch)
    }
}

OnBangKeyDown(ih, vk, sc) {
    global TypingBuffer
    keyName := GetKeyName(Format("vk{:x}sc{:x}", vk, sc))
    if (keyName = "Space") {
        CommitBuffer(" ")
    } else if (keyName = "Enter") {
        if (TypingBuffer != "") {
            CommitBuffer("")
        }
        Send("{Enter}")
    } else if (keyName = "Backspace") {
        if (TypingBuffer != "") {
            TypingBuffer := SubStr(TypingBuffer, 1, StrLen(TypingBuffer) - 1)
            if (TypingBuffer != "")
                ToolTip(TypingBuffer . " ➔ " . TransliterateBangla(TypingBuffer))
            else
                ToolTip()
        } else {
            Send("{Backspace}")
        }
    } else if (keyName = "Escape") {
        if (TypingBuffer != "") {
            TypingBuffer := ""
            ToolTip()
        } else {
            Send("{Escape}")
        }
    } else if (keyName = "Control" || keyName = "LControl" || keyName = "RControl"
        || keyName = "Shift" || keyName = "LShift" || keyName = "RShift"
        || keyName = "Alt" || keyName = "LAlt" || keyName = "RAlt"
        || keyName = "LWin" || keyName = "RWin") {
        ; Modifiers are passed through; wait for the following shortcut key.
    } else if (RegExMatch(keyName, "i)^[a-z0-9]$")) {
        ; Printable keys are handled by OnChar; keep letters in the same phonetic word.
    } else {
        ; Commit before caret movement, function keys, and application shortcuts.
        CommitBuffer("")
    }
}

; Global Toggle Hotkey (${shortcutLabel})
${hotkeySyntax}:: {
    ToggleBangKeyMode()
}

^!v:: {
    ToggleGlobalVoice()
}

InitializeBangKeyTray()
ShowHud("BangKey tray ready — ${shortcutLabel} চাপুন বাংলা/English বদলাতে", 2500)
`;
}

export function downloadWindowsAhkCompanion(shortcut: DesktopShortcutChoice = 'F12'): void {
  const script = buildWindowsAhkCompanionScript(shortcut);
  // Prepend UTF-8 BOM so AutoHotkey v2 handles Bengali Unicode natively
  const blob = new Blob(['\uFEFF' + script], { type: 'text/plain;charset=utf-8' });
  triggerFileDownload(blob, `BangKey-Windows-${shortcut}.ahk`);
}
