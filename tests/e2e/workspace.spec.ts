import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  // Keep the workflow suite deterministic on headless Chromium, which exposes WebGL2 through
  // SwiftShader but can take several seconds per glass animation. A separate smoke test exercises
  // the WebGL path; these workflows validate the documented CSS fallback and app behavior.
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type === 'webgl2') return null;
      return getContext.call(this, type as never, ...(args as []));
    };
  });
  await page.goto('/');
});

test('phonetic typing commits a Bengali suggestion and punctuation', async ({ page }) => {
  const editor = page.getByLabel('বাংলা লেখার জায়গা');
  await editor.focus();
  await page.keyboard.type('ami', { delay: 25 });
  await expect(editor).toHaveValue(/আমি/);
  await page.keyboard.press('Space');
  await expect(editor).toHaveValue(/আমি\s/);
  await page.locator('#punct-btn-dari').click();
  await expect(editor).toHaveValue(/আমি\s*।/);
});

test('PWA manifest keeps the Windows app name and install identity', async ({ page }) => {
  const manifest = await page.evaluate(async () => {
    const response = await fetch('/manifest.webmanifest');
    if (!response.ok) throw new Error(`Manifest request failed: ${response.status}`);
    return response.json() as Promise<Record<string, unknown>>;
  });

  expect(manifest).toMatchObject({
    name: 'Bangla Keyboard for Windows',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
  });
});

test('Windows setup explains global companion requirement and install path', async ({ page }) => {
  await page.locator('#desktop-anywhere-btn').click();
  const companion = page.locator('#desktop-anywhere-modal');
  await expect(companion).toBeVisible();
  await companion.getByRole('button', { name: /Windows অ্যাপ/ }).click();
  await expect(companion.getByRole('note')).toContainText('tray helper');
  await expect(companion.getByRole('note')).toContainText('Ctrl+Alt+V');
  await expect(companion.getByRole('note')).toContainText('আগের অ্যাপে ফিরে বলুন');
  await expect(companion.getByText(/Install-BangKey\.ps1 -Install/)).toBeVisible();
  await expect(companion.getByText(/-Uninstall/)).toBeVisible();
});

test('Windows voice launcher checks the base health URL before adding its launch query', async () => {
  const launcher = await readFile('desktop/windows/Launch-BangKey.ps1', 'utf8');
  expect(launcher).toContain("$baseUrl = 'http://127.0.0.1:3000'");
  expect(launcher).toContain('$healthUrl = "$baseUrl/api/health"');
  expect(launcher).toContain('if ($GlobalVoice) { $url = "$baseUrl/?bangkeyGlobalVoice=1" }');
});

test('Windows companion buffers printable letters until word commit', async () => {
  const companion = await readFile('desktop/windows/BangKey-Windows-F12.ahk', 'utf8');
  expect(companion).toContain('WordMap["ami"] := "আমি"');
  expect(companion).toContain('F12:: {');
  expect(companion).toContain('^!v:: {');
  expect(companion).toContain('SetTimer(PollGlobalVoice, 150)');
  expect(companion).toContain('X-BangKey-Voice-Active');
  expect(companion).toContain('RegExMatch(keyName, "i)^[a-z0-9]$")');
  expect(companion).toContain('Printable keys are handled by OnChar; keep letters in the same phonetic word.');
});

test('desktop voice relay streams Bengali phrases to the tray companion', async ({ page }) => {
  const relay = await page.evaluate(async () => {
    await fetch('/api/desktop-voice/start', { method: 'POST' });
    await fetch('/api/desktop-voice/ready', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ready: true }),
    });
    await fetch('/api/desktop-voice/chunk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'আমি বলছি ' }),
    });
    const status = await fetch('/api/desktop-voice/status').then(response => response.json());
    const next = await fetch('/api/desktop-voice/next');
    const chunk = await next.text();
    await fetch('/api/desktop-voice/stop', { method: 'POST' });
    const stopped = await fetch('/api/desktop-voice/status').then(response => response.json());
    return {
      status,
      active: next.headers.get('X-BangKey-Voice-Active'),
      ready: next.headers.get('X-BangKey-Voice-Ready'),
      chunk,
      stopped,
    };
  });

  expect(relay).toEqual({
    status: { active: true, ready: true },
    active: '1',
    ready: '1',
    chunk: 'আমি বলছি ',
    stopped: { active: false, ready: false },
  });
});

test('global voice launch listens and relays live Bengali recognition', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { configurable: true, value: undefined });
    Object.defineProperty(window, 'webkitAudioContext', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [] }) },
    });
    const MockSpeechRecognition = class {
      lang = '';
      continuous = false;
      interimResults = false;
      onresult: ((event: any) => void) | null = null;
      onerror: ((event: any) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        setTimeout(() => {
          const result = Object.assign([{ transcript: 'আমি বলছি' }], { isFinal: true });
          this.onresult?.({ resultIndex: 0, results: [result] });
        }, 100);
      }
      stop() {}
      abort() {}
    };
    (window as any).SpeechRecognition = MockSpeechRecognition;
    (window as any).webkitSpeechRecognition = MockSpeechRecognition;
  });

  await page.goto('/?bangkeyGlobalVoice=1');
  const voicePanel = page.locator('#voice-dictation-bar');
  await expect(voicePanel).toBeVisible();
  await expect(voicePanel).toContainText('আমি বলছি');

  const relayed = await page.evaluate(async () => {
    const response = await fetch('/api/desktop-voice/next');
    return response.text();
  });
  expect(relayed).toBe('আমি বলছি ');
  await page.locator('#voice-dictation-bar').getByRole('button', { name: 'থামুন' }).click();
});
test('always-visible language buttons switch Bangla and English accessibly', async ({ page }) => {
  const bangla = page.locator('#mode-phonetic-btn');
  const english = page.locator('#mode-english-btn');
  await expect(bangla).toHaveAttribute('aria-pressed', 'true');
  await expect(english).toHaveAttribute('aria-pressed', 'false');

  await english.click();
  await expect(english).toHaveAttribute('aria-pressed', 'true');
  await expect(bangla).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('F12');
  await expect(bangla).toHaveAttribute('aria-pressed', 'true');
  await expect(english).toHaveAttribute('aria-pressed', 'false');
});

test('virtual keys type and delete without leaking action keys into the editor', async ({ page }) => {
  const editor = page.getByLabel('বাংলা লেখার জায়গা');
  await editor.focus();
  const before = await editor.inputValue();
  const keyA = page.locator('[id^="key-KeyA-"]').first();
  await keyA.click();
  await expect(editor).not.toHaveValue(before);
  await page.locator('[id^="key-Backspace-"]').first().click();
  await expect(editor).toHaveValue(before);
});

test('virtual layouts keep Settings in the toolbar and omit the transparency action', async ({ page }) => {
  await expect(page.locator('#theme-settings-btn')).toHaveCount(1);

  const removedActions = page.locator('[id^="key-Settings-"], [id^="key-TransparentToggle-"]');
  for (const modeIndex of [0, 1, 2]) {
    await page.locator('.workspace-mode-switcher [role="radio"]').nth(modeIndex).click();
    await expect(removedActions).toHaveCount(0);
  }
});

test('dictionary can be searched, added, and saved without typing into the editor', async ({ page }) => {
  const editor = page.getByLabel('বাংলা লেখার জায়গা');
  const initial = await editor.inputValue();
  await page.locator('#titlebar-dictionary-btn').click();
  const dialog = page.getByRole('dialog', { name: /ব্যক্তিগত অভিধান/ });
  await expect(dialog).toBeVisible();
  await expect(page.getByPlaceholder('যেমন: asl')).toBeFocused();
  await page.getByPlaceholder('যেমন: asl').fill('codex');
  await page.getByPlaceholder('যেমন: আসসালামু আলাইকুম').fill('বাংলা স্টুডিও');
  await expect(editor).toHaveValue(initial);
  await page.getByRole('button', { name: 'শর্টকাট যুক্ত করুন' }).click();
  await expect(dialog.getByText('codex')).toBeVisible();
  await dialog.getByRole('searchbox', { name: 'অভিধানে খুঁজুন' }).fill('codex');
  await expect(dialog.getByText('বাংলা স্টুডিও')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('#titlebar-dictionary-btn')).toBeFocused();
  await page.reload();
  await page.locator('#titlebar-dictionary-btn').click();
  await expect(page.getByRole('dialog').getByText('বাংলা স্টুডিও')).toBeVisible();
});

test('Juktoborno helper filters entries and opens its glass help surfaces', async ({ page }) => {
  const editor = page.getByLabel('বাংলা লেখার জায়গা');
  await page.getByRole('button', { name: 'যুক্তবর্ণ সহায়ক' }).click();
  const helper = page.getByRole('dialog', { name: /যুক্তবর্ণ সহায়িকা/ });
  await expect(helper).toBeVisible();

  const helpTrigger = helper.getByRole('button', { name: 'যুক্তবর্ণ খোঁজার টিপস' });
  await helpTrigger.click();
  await expect(page.getByRole('heading', { name: 'দ্রুত খোঁজার টিপস' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'দ্রুত খোঁজার টিপস' })).toBeHidden();
  await expect(helpTrigger).toBeFocused();

  const category = helper.getByRole('combobox', { name: 'বিভাগ' });
  await category.click();
  await page.getByRole('option', { name: 'ক-বর্গ' }).click();
  await helper.getByPlaceholder(/যুক্তবর্ণ বা ফোনেটিক খুঁজুন/).fill('kkh');
  const result = helper.getByRole('button', { name: /ক্ষ/ });
  await expect(result).toBeVisible();
  await result.click();
  await expect(editor).toHaveValue(/ক্ষ/);
});

test('three Settings sections preserve theme and workspace width across reloads', async ({ page }) => {
  await page.locator('#theme-settings-btn').click();
  const settings = page.getByRole('dialog', { name: 'সেটিংস' });

  const appearance = settings.getByRole('radio', { name: 'Appearance' });
  const workspace = settings.getByRole('radio', { name: 'Workspace' });
  const typingSound = settings.getByRole('radio', { name: 'Typing & sound' });
  await expect(appearance).toBeVisible();
  await expect(workspace).toBeVisible();
  await expect(typingSound).toBeVisible();

  await appearance.click();
  const preset = settings.getByRole('combobox', { name: 'Theme preset' });
  await preset.click();
  await page.getByRole('option', { name: /Modern Minimal/ }).click();

  await workspace.click();
  const width = settings.getByRole('combobox', { name: 'Window width' });
  await width.click();
  await page.getByRole('option', { name: 'প্রশস্ত' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bangla_kb_width'))).toBe('wide');

  await typingSound.click();
  const subLabels = settings.getByRole('switch', { name: 'ফনেটিক ইঙ্গিত' });
  const wasShowingSubLabels = await subLabels.getAttribute('aria-checked') === 'true';
  await subLabels.click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bangla_kb_sublabels'))).toBe(String(!wasShowingSubLabels));
  await settings.getByRole('radio', { name: 'সফট' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bangla_kb_sound_style'))).toBe('soft');

  await settings.getByRole('button', { name: /সম্পন্ন/ }).click();
  await expect(page.locator('#keyboard-status-bar')).toContainText('Modern Minimal');
  await page.reload();
  await expect(page.locator('#keyboard-status-bar')).toContainText('Modern Minimal');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bangla_kb_sound_style'))).toBe('soft');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bangla_kb_sublabels'))).toBe(String(!wasShowingSubLabels));
});

test('sound preference stays synchronized in the quick button and overflow checkbox', async ({ page }) => {
  const soundButton = page.locator('#sound-toggle-btn');
  const menuTrigger = page.getByRole('button', { name: 'আরও কাজ' });
  await expect(soundButton).toHaveAttribute('aria-pressed', 'true');

  await menuTrigger.click();
  const menu = page.getByRole('menu');
  const soundItem = menu.getByRole('menuitemcheckbox', { name: /কীপ্রেস শব্দ/ });
  await soundItem.click();
  await expect(soundItem).toHaveAttribute('aria-checked', 'false');
  await expect(soundButton).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bangla_kb_sound'))).toBe('false');

  await page.keyboard.press('Escape');
  await expect(menuTrigger).toBeFocused();
  await soundButton.click();
  await expect(soundButton).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bangla_kb_sound'))).toBe('true');
});

test('text entered in a utility search does not trigger workspace actions', async ({ page }) => {
  await page.locator('#titlebar-dictionary-btn').click();
  const dialog = page.getByRole('dialog', { name: /ব্যক্তিগত অভিধান/ });
  const search = dialog.getByRole('searchbox', { name: 'অভিধানে খুঁজুন' });

  await search.fill('settings sound keyboard');
  await expect(search).toHaveValue('settings sound keyboard');
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'সেটিংস' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('#titlebar-dictionary-btn')).toBeFocused();
});

test('clearing text requires an explicit accessible confirmation', async ({ page }) => {
  const editor = page.getByLabel('বাংলা লেখার জায়গা');
  const original = await editor.inputValue();
  const clearButton = page.locator('#clear-text-btn');
  await expect(clearButton).toHaveAttribute('aria-label', 'সব লেখা মুছুন');
  await clearButton.click();
  const confirm = page.getByRole('alertdialog', { name: /সব লেখা মুছে দেবেন/ });
  await expect(confirm).toBeVisible();
  const cancel = confirm.getByRole('button', { name: 'বাতিল' });
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(confirm).toBeHidden();
  await expect(editor).toHaveValue(original);
  await clearButton.click();
  const confirmClear = page.getByRole('alertdialog').getByRole('button', { name: 'সব মুছুন' });
  await page.keyboard.press('Tab');
  await expect(confirmClear).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(editor).toHaveValue('');
});

test('copy and PNG export report completion and download a card', async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (value: string) => localStorage.setItem('test-clipboard', value) },
    });
  });
  const editor = page.getByLabel('বাংলা লেখার জায়গা');
  const text = await editor.inputValue();
  await page.locator('#copy-text-btn').click();
  await expect(page.locator('#copy-text-btn')).toContainText('কপি হয়েছে');
  await expect(page.locator('span[role="status"][aria-live="polite"]').filter({ hasText: 'কপি হয়েছে' })).toBeAttached();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('test-clipboard'))).toBe(text);

  await page.locator('#export-card-btn').click();
  const dialog = page.getByRole('dialog', { name: /টাইপোগ্রাফি কার্ড এক্সপোর্টার/ });
  await expect(dialog).toBeVisible();
  await dialog.getByPlaceholder('আপনার নাম...').fill('BangKey');
  await expect(dialog.getByText('— BangKey')).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await dialog.getByRole('button', { name: /ছবি হিসেবে সংরক্ষণ/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^Bangla_Card_\d+\.png$/);
});

test('compact toolbar moves secondary actions into an accessible menu', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const menuTrigger = page.getByRole('button', { name: 'আরও কাজ' });
  await menuTrigger.click();
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: /ব্যক্তিগত অভিধান/ })).toBeVisible();
  const sound = menu.getByRole('menuitemcheckbox', { name: /কীপ্রেস শব্দ/ });
  const soundWasEnabled = await sound.getAttribute('aria-checked') === 'true';
  await sound.click();
  await expect(sound).toHaveAttribute('aria-checked', String(!soundWasEnabled));
  await sound.click();
  await expect(sound).toHaveAttribute('aria-checked', String(soundWasEnabled));
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(menuTrigger).toBeFocused();
  await menuTrigger.click();
  const dictionaryAction = page.getByRole('menuitem', { name: /ব্যক্তিগত অভিধান/ });
  await expect(dictionaryAction).toBeVisible();
  await dictionaryAction.click();
  const dialog = page.getByRole('dialog', { name: /ব্যক্তিগত অভিধান/ });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(menuTrigger).toBeFocused();
});

test('install guide traps focus and closes with Escape', async ({ page }) => {
  const trigger = page.locator('#pwa-install-btn');
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: /ল্যাপটপে ইন্সটল করার নিয়ম/ });
  const close = page.getByRole('button', { name: 'ইন্সটল নির্দেশিকা বন্ধ করুন' });
  const done = page.getByRole('button', { name: 'বুঝতে পেরেছি' });
  await expect(dialog).toBeVisible();
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(done).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('offline feedback appears and the editor still works without WebGL2', async ({ page }) => {
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.getByText(/অফলাইন মোড/)).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('online')));

  const fallbackPage = await page.context().newPage();
  await fallbackPage.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type === 'webgl2') return null;
      return getContext.call(this, type as never, ...(args as []));
    };
  });
  await fallbackPage.goto('/');
  const editor = fallbackPage.getByLabel('বাংলা লেখার জায়গা');
  await editor.focus();
  await fallbackPage.keyboard.type('ami');
  await expect(editor).toHaveValue(/আমি/);
  await fallbackPage.close();
});

test('reduced motion and compact window sizes remain usable without horizontal overflow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const editor = page.getByLabel('বাংলা লেখার জায়গা');
  await editor.focus();
  await page.keyboard.type('ami');
  await expect(editor).toHaveValue(/আমি/);

  for (const width of [320, 375, 430, 768, 834, 1024, 1440]) {
    await page.setViewportSize({ width, height: width < 600 ? 800 : 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (width === 320 || width === 1440) {
      await page.screenshot({ path: test.info().outputPath(`workspace-${width}.png`), fullPage: true });
    }
    if (width === 320) {
      await expect.poll(() => page.evaluate(() => {
        const brand = document.querySelector('.workspace-brand')!.getBoundingClientRect();
        const toolbar = document.querySelector('.workspace-toolbar')!.getBoundingClientRect();
        return brand.right <= toolbar.left;
      })).toBe(true);
    }
  }
  await page.setViewportSize({ width: 844, height: 390 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const lastKey = page.locator('#virtual-keyboard button').last();
  await lastKey.scrollIntoViewIfNeeded();
  await expect.poll(() => lastKey.evaluate(node => node.getBoundingClientRect().bottom <= window.innerHeight + 1)).toBe(true);
});
