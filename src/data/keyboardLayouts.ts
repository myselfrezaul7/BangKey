import { KeyDefinition } from '../types';

/**
 * BangKey - Refined Gboard Material Layout (বাংলা ফনেটিক ⇄ ABC English)
 * Symmetric 10-key number row, balanced QWERTY rows, and Gboard bottom bar with Language Switch
 */
export const PHONETIC_QWERTY_ROWS: KeyDefinition[][] = [
  // Numbers Row (Clean 10-key symmetric Gboard row)
  [
    { primary: '1', secondary: '১', code: 'Digit1' },
    { primary: '2', secondary: '২', code: 'Digit2' },
    { primary: '3', secondary: '৩', code: 'Digit3' },
    { primary: '4', secondary: '৪', code: 'Digit4' },
    { primary: '5', secondary: '৫', code: 'Digit5' },
    { primary: '6', secondary: '৬', code: 'Digit6' },
    { primary: '7', secondary: '৭', code: 'Digit7' },
    { primary: '8', secondary: '৮', code: 'Digit8' },
    { primary: '9', secondary: '৯', code: 'Digit9' },
    { primary: '0', secondary: '০', code: 'Digit0' },
  ],
  // QWERTY Row 1 (10 Keys)
  [
    { primary: 'q', secondary: 'ক', code: 'KeyQ' },
    { primary: 'w', secondary: 'ও', code: 'KeyW' },
    { primary: 'e', secondary: 'ে', code: 'KeyE' },
    { primary: 'r', secondary: 'র', code: 'KeyR' },
    { primary: 't', secondary: 'ত', code: 'KeyT' },
    { primary: 'y', secondary: 'য়', code: 'KeyY' },
    { primary: 'u', secondary: 'ু', code: 'KeyU' },
    { primary: 'i', secondary: 'ি', code: 'KeyI' },
    { primary: 'o', secondary: 'ো', code: 'KeyO' },
    { primary: 'p', secondary: 'প', code: 'KeyP' },
  ],
  // QWERTY Row 2 (9 Keys - Balanced Gboard Indentation)
  [
    { primary: 'a', secondary: 'া', code: 'KeyA' },
    { primary: 's', secondary: 'স', code: 'KeyS' },
    { primary: 'd', secondary: 'দ', code: 'KeyD' },
    { primary: 'f', secondary: 'ফ', code: 'KeyF' },
    { primary: 'g', secondary: 'গ', code: 'KeyG' },
    { primary: 'h', secondary: 'হ', code: 'KeyH' },
    { primary: 'j', secondary: 'জ', code: 'KeyJ' },
    { primary: 'k', secondary: 'ক', code: 'KeyK' },
    { primary: 'l', secondary: 'ল', code: 'KeyL' },
  ],
  // QWERTY Row 3 (Shift + 7 Keys + Backspace)
  [
    { primary: '⇧', code: 'ShiftLeft', type: 'modifier', width: 'w-12 sm:w-14' },
    { primary: 'z', secondary: 'য', code: 'KeyZ' },
    { primary: 'x', secondary: 'ক্স', code: 'KeyX' },
    { primary: 'c', secondary: 'চ', code: 'KeyC' },
    { primary: 'v', secondary: 'ভ', code: 'KeyV' },
    { primary: 'b', secondary: 'ব', code: 'KeyB' },
    { primary: 'n', secondary: 'ন', code: 'KeyN' },
    { primary: 'm', secondary: 'ম', code: 'KeyM' },
    { primary: '⌫', code: 'Backspace', type: 'backspace', width: 'w-13 sm:w-16' },
  ],
  // Bottom Row (Gboard Material Authentic with Language Switch)
  [
    { primary: '?123', code: 'Symbols', type: 'action', width: 'w-14 sm:w-16' },
    { primary: ',', secondary: '<', code: 'Comma', type: 'char', width: 'w-10 sm:w-11' },
    { primary: '🌐', code: 'ToggleLang', type: 'action', width: 'w-10 sm:w-11' },
    { primary: 'Space', code: 'Space', type: 'space', width: 'flex-1' },
    { primary: '।', secondary: '.', code: 'Period', type: 'char', width: 'w-10 sm:w-11' },
    { primary: '↵', code: 'Enter', type: 'enter', width: 'w-15 sm:w-18' },
  ],
];

/**
 * BangKey - Gboard Symbols & Bengali Numerals Layer
 */
export const PHONETIC_SYMBOLS_ROWS: KeyDefinition[][] = [
  // Bengali Numbers Row
  [
    { primary: '১', secondary: '1', code: 'Digit1' },
    { primary: '২', secondary: '2', code: 'Digit2' },
    { primary: '৩', secondary: '3', code: 'Digit3' },
    { primary: '৪', secondary: '4', code: 'Digit4' },
    { primary: '৫', secondary: '5', code: 'Digit5' },
    { primary: '৬', secondary: '6', code: 'Digit6' },
    { primary: '৭', secondary: '7', code: 'Digit7' },
    { primary: '৮', secondary: '8', code: 'Digit8' },
    { primary: '৯', secondary: '9', code: 'Digit9' },
    { primary: '০', secondary: '0', code: 'Digit0' },
  ],
  // Row 1: Common Punctuation & Currency
  [
    { primary: '@', code: 'At' },
    { primary: '#', code: 'Hash' },
    { primary: '৳', secondary: '$', code: 'Taka' },
    { primary: '%', code: 'Percent' },
    { primary: '&', code: 'Ampersand' },
    { primary: '-', code: 'Minus' },
    { primary: '+', code: 'Plus' },
    { primary: '(', code: 'ParenLeft' },
    { primary: ')', code: 'ParenRight' },
    { primary: '/', code: 'Slash' },
  ],
  // Row 2: Secondary Symbols & Bengali Marks
  [
    { primary: '*', code: 'Star' },
    { primary: '"', code: 'Quote' },
    { primary: "'", code: 'Apos' },
    { primary: ':', code: 'Colon' },
    { primary: ';', code: 'Semicolon' },
    { primary: '!', code: 'Exclamation' },
    { primary: '?', code: 'Question' },
    { primary: '—', code: 'Dash' },
    { primary: '্', code: 'Hasant' },
    { primary: '⌫', code: 'Backspace', type: 'backspace', width: 'w-12 sm:w-14' },
  ],
  // Row 3: Symbols Controls
  [
    { primary: 'ABC', code: 'Letters', type: 'action', width: 'w-14 sm:w-16' },
    { primary: '।', code: 'Dari', type: 'char', width: 'w-10 sm:w-11' },
    { primary: '🌐', code: 'ToggleLang', type: 'action', width: 'w-10 sm:w-11' },
    { primary: 'Space', code: 'Space', type: 'space', width: 'flex-1' },
    { primary: '.', code: 'Period', type: 'char', width: 'w-10 sm:w-11' },
    { primary: '↵', code: 'Enter', type: 'enter', width: 'w-15 sm:w-18' },
  ],
];
