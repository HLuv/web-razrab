import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const entry = readFileSync(new URL('../css/entry.css', import.meta.url), 'utf8');
const css = readFileSync(new URL('../css/incident.css', import.meta.url), 'utf8');
function uncomment(s) { return s.replace(/\/\*[\s\S]*?\*\//g, ''); }
const clean = uncomment(css);
test('Внешние стили помещены в слой vendor', () => assert.match(entry, /@import\s+url\(['"]?\.\/vendor\.css['"]?\)\s+layer\(vendor\)\s*;/));
test('Нет !important в новом компоненте', () => assert.doesNotMatch(clean, /!important\b/i));
test('Нет глобального класса .is-danger', () => assert.doesNotMatch(clean, /(?:^|[},\s])\.is-danger\s*\{/));
test('Нет широкого селектора для p внутри карточки', () => assert.doesNotMatch(clean, /\.incident-card\s+p\s*\{/));
test('Новый компонент не хранит жёстко заданные цвета', () => assert.doesNotMatch(clean, /#[a-f\d]{3,8}\b/i));
test('Нет жесткой сетки из двух колонок фиксированной минимальной ширины', () => assert.doesNotMatch(clean, /grid-template-columns\s*:\s*repeat\(2\s*,\s*minmax\(\s*\d+(?:\.\d+)?rem/i));
test('Только критическая карточка выделяется по :has()', () => assert.match(clean, /\.incident-card:has\(/));
test('Новый компонент использует семантические токены', () => assert.match(clean, /var\(--color-/));
