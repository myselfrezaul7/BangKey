import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { buildWindowsAhkCompanionScript } from '../src/utils/desktopCompanions';

const outputPath = resolve('desktop/windows/BangKey-Windows-F12.ahk');
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `\uFEFF${buildWindowsAhkCompanionScript('F12')}`, 'utf8');
console.log(`Generated ${outputPath}`);
