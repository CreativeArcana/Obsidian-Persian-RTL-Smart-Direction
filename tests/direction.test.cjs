'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const context = { module: { exports: {} }, require: name => {
  assert.equal(name, 'obsidian');
  return { Plugin: class {} };
} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../main.js'), 'utf8'), context);
const { latinRanges, documentDirections, codeComments } = context.module.exports.helpers;
const phrases = (text, markdown = false) => Array.from(latinRanges(text, markdown), range => text.slice(range.from, range.to));

test('preserves Persian combining marks and suffixes beside English names', () => {
  const text = 'دربارهٔ Projectهای تازه‌شان آمده بودند: **Carmack** دربارهٔ Quake III Arena، در id Software';
  assert.deepEqual(phrases(text, true), ['Project', 'Carmack', 'Quake III Arena', 'id Software']);
  assert.deepEqual(phrases('نقشِ NPC‌ها و CurrentEmotionای که تعیین شد'), ['NPC', 'CurrentEmotion']);
});

test('keeps label punctuation in RTL regardless of spacing or Markdown styling', () => {
  for (const gap of ['', ' ', '  ', '\t']) {
    assert.deepEqual(phrases('### لایه دوم' + gap + ':' + gap + 'Dominance خنثی (`D0`)', true), ['Dominance', '(`D0`)']);
    assert.deepEqual(phrases('CurrentPAD' + gap + '=' + gap + 'آخرین حس'), ['CurrentPAD']);
    assert.deepEqual(phrases('SocialTreatment:' + gap + 'احترام'), ['SocialTreatment']);
  }
  assert.deepEqual(phrases('> - **SocialTreatment:** احترام', true), ['SocialTreatment']);
  assert.deepEqual(phrases('به **۱۲ گروه ظاهری** تقسیم شد', true), ['۱۲']);
  assert.deepEqual(phrases('مرحله 2: Unity را نصب کن'), ['2', 'Unity']);
  assert.deepEqual(phrases('عنوان: AI Paw Shop: Dungeon Haven و ساعت 12:30'), ['AI Paw Shop: Dungeon Haven', '12:30']);
  assert.deepEqual(phrases('مسیر: E:\\General Projects\\Obsidian و https://example.com:8080/a'), ['E:\\General Projects\\Obsidian', 'https://example.com:8080/a']);
});

test('matches quotes locally without taking a Persian closing quote or splitting contractions', () => {
  assert.deepEqual(phrases('داکیومنت "پرامپت PAD" یا همین متن "Prompt RTL"'), ['PAD', '"Prompt RTL"']);
  assert.deepEqual(phrases('نام "پرامپت PAD" "Prompt RTL" است'), ['PAD', '"Prompt RTL"']);
  assert.deepEqual(phrases('نام «نسخه Unity» و “AI Paw Shop” و «JetEngine»'), ['Unity', '“AI Paw Shop”', '«JetEngine»']);
  assert.deepEqual(phrases('تست "English فارسی" و \'یک API\' و "A. B"'), ['English', 'API', '"A. B"']);
  assert.deepEqual(phrases("عنوان Today's Visitors و Today’s Visitors"), ["Today's Visitors", 'Today’s Visitors']);
});

test('recognizes manual numbering on each line and keeps dates and numeric ranges intact', () => {
  const text = "2- Today's Visitors به وسط صفحه منتقل بشند.\r\n۳- Journal شامل صفحات باشد\n4- در پیوست";
  for (const markdown of [true, false]) {
    assert.deepEqual(phrases(text, markdown), ["Today's Visitors", 'Journal']);
    assert.deepEqual(phrases('5-GoalPressure: ایجاد فشار', markdown), ['GoalPressure']);
    assert.deepEqual(phrases('۱۰– Budget: بودجه', markdown), ['Budget']);
    assert.deepEqual(phrases('2 - Journal شامل صفحات باشد', markdown), ['Journal']);
    assert.deepEqual(phrases(': 4- Excitation تنش', markdown), ['Excitation']);
    assert.deepEqual(phrases('2026-12-26 و 10-20 روز', markdown), ['2026-12-26', '10-20']);
  }
  assert.deepEqual(phrases('> ٢- [x] Journal متن', true), ['Journal']);
  assert.deepEqual(Array.from(documentDirections('1- English only\n2- Journal متن').rtlLines), [2]);
});

test('keeps signed quantities, PAD expressions, times and codes in their original order', () => {
  assert.deepEqual(phrases('کمتر از -0.50 تا +1/3 و −۲٫۵٪ یا ۱۲:۳۰'), ['-0.50', '+1/3', '−۲٫۵٪', '۱۲:۳۰']);
  assert.deepEqual(phrases('بین -1 و +1 در (0,0,0) با D- و D+'), ['-1', '+1', '(0,0,0)', 'D-', 'D+']);
  assert.deepEqual(phrases('| خنثی | `-1/3 <= x <= +1/3` | `0` |', true), ['`-1/3 <= x <= +1/3`', '`0`']);
  assert.deepEqual(phrases('فرمول: Beta = EmotionalRecovery و TargetPAD = (0,0,0)'), ['Beta = EmotionalRecovery', 'TargetPAD = (0,0,0)']);
  assert.deepEqual(phrases('کد !Enemy و _enemyCount و C++'), ['!Enemy', '_enemyCount', 'C++']);
});

test('keeps a multiword English phrase together inside Persian', () => {
  assert.deepEqual(phrases('ویدئو How to cook pizza? را داشتم می‌دیدم.'), ['How to cook pizza?']);
  assert.deepEqual(phrases('متن How  to\tcook pizza? فارسی'), ['How  to\tcook pizza?']);
});

test('keeps terminal English words and identifiers in source order', () => {
  for (const word of ['Agent', 'human_check', 'AGENTS', 'Unity']) {
    assert.deepEqual(phrases(`در مسیر ${word}`), [word]);
  }
});

test('does not merge across Persian, table cells, or line boundaries', () => {
  assert.deepEqual(phrases('| فارسی Agent | hello world |'), ['Agent', 'hello world']);
  assert.deepEqual(phrases('English\nnext line'), ['English', 'next line']);
  assert.deepEqual(phrases('Agent و Unity'), ['Agent', 'Unity']);
  assert.deepEqual(phrases('Agent، Unity'), ['Agent', 'Unity']);
});

test('preserves balanced brackets around phrases and mixed-language brackets', () => {
  assert.deepEqual(phrases('متن (How to cook pizza?) فارسی'), ['(How to cook pizza?)']);
  assert.deepEqual(phrases('متن (نسخه Agent) فارسی'), ['Agent']);
  assert.deepEqual(phrases('متن (Agent نسخه) فارسی'), ['Agent']);
  assert.deepEqual(phrases('متن [hello world](https://example.com) فارسی'), ['[hello world](https://example.com)']);
  assert.deepEqual(phrases('متن (Cook pizza. Then eat.) فارسی'), ['(Cook pizza. Then eat.)']);
});

test('retains fenced-code, frontmatter and Persian comment classification', () => {
  const result = documentDirections('---\ntitle: نمونه\n---\n\nمتن How to cook pizza? فارسی\n\n```js\nconst a = "متن";\n// متن hello world\n```\n\n| یادداشت |\n| --- |\n| در مسیر Agent |');
  assert.deepEqual(Array.from(result.rtlLines), [2, 5, 9, 12, 14]);
  assert.equal(codeComments(['const url = "https://example.com"; // متن hello world'], 'js').get(0)[0].standalone, false);
});

test('keeps sentence periods outside English runs while preserving internal dots', () => {
  assert.deepEqual(phrases('پیشنهاد فعلی است. LLM استدلال را ارزیابی می‌کند.'), ['LLM']);
  assert.deepEqual(phrases('با هنر 2D در Unity .'), ['2D', 'Unity']);
  assert.deepEqual(phrases('با هنر 2D در Unity.'), ['2D', 'Unity']);
  assert.deepEqual(phrases('متن LLM-Wiki/AGENTS.md و https://example.com و v1.2 و .NET'), ['LLM-Wiki/AGENTS.md', 'https://example.com', 'v1.2', '.NET']);
  assert.deepEqual(phrases('متن `Unity`. LLM فارسی'), ['`Unity`', 'LLM']);
});

test('separates ordered list numbers and English phrases, including nested tasks', () => {
  for (const text of ['1. this task شماره درست نوشته شود', '  12) this task شماره', '> 3. [ ] this task شماره']) {
    const ranges = Array.from(latinRanges(text, true), range => text.slice(range.from, range.to));
    assert.deepEqual(ranges, ['this task']);
  }
});

test('handles Persian text fences as prose and keeps programming statements LTR', () => {
  for (const language of ['text', 'txt', 'plain', 'plaintext', 'TEXT']) {
    const source = '```' + language + '\nپروژهٔ فعلی Vault من است.\nEnglish only\nابتدا Doctor و Status بده.\n```';
    assert.deepEqual(Array.from(documentDirections(source).rtlLines), [2, 4]);
  }
  assert.deepEqual(Array.from(documentDirections('```js\nconst text = "فارسی";\n```').rtlLines), []);
});
