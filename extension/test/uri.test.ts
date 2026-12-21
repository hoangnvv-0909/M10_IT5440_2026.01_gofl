import * as assert from 'node:assert/strict';
import { test } from 'node:test';
import { LinkError, parseLink, settingOf } from '../src/uri';

test('a link sets the mode', () => {
  assert.deepEqual(parseLink('/mode', 'mode=e0'), { mode: 'e0' });
  assert.deepEqual(parseLink('/load', 'mode=E1'), { mode: 'e1' });
});

test('a link carries a Windows prompt path', () => {
  const q = 'mode=e0&prompt=' + encodeURIComponent('D:\\WeTroll\\experiments\\VDCE17-e0-1\\prompt.json');
  assert.deepEqual(parseLink('/load', q), { mode: 'e0', prompt: 'D:\\WeTroll\\experiments\\VDCE17-e0-1\\prompt.json' });
  assert.deepEqual(parseLink('load/', 'prompt=%2Ftmp%2Fp.json'), { prompt: '/tmp/p.json' });
});

test('bad links are refused', () => {
  assert.throws(() => parseLink('/load', 'mode=e2'), LinkError);
  assert.throws(() => parseLink('/load', ''), LinkError);
  assert.throws(() => parseLink('/other', 'mode=e0'), LinkError);
});

test('prompt mode maps to the setting', () => {
  assert.equal(settingOf('E0'), 'e0');
  assert.equal(settingOf('E1'), 'e1');
});
