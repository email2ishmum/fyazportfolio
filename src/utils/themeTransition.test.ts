import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRippleEndRadius,
  resolveInitialTheme,
} from './themeTransition';

test('resolveInitialTheme defaults to light and honors persisted dark mode', () => {
  assert.equal(resolveInitialTheme(null), 'light');
  assert.equal(resolveInitialTheme(undefined), 'light');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(resolveInitialTheme('unexpected'), 'light');
});

test('computeRippleEndRadius covers farthest viewport corner from click origin', () => {
  // Top-right button on 1440x900 screen -> farthest corner is bottom-left (0, 900)
  const rTopRight = computeRippleEndRadius(1400, 40, 1440, 900);
  assert.equal(
    Number(rTopRight.toFixed(2)),
    Number(Math.hypot(1400, 860).toFixed(2)),
  );
  assert.ok(rTopRight > 1600);

  // Center click on 1000x1000 screen -> farthest corner is 500*sqrt(2)
  const rCenter = computeRippleEndRadius(500, 500, 1000, 1000);
  assert.equal(
    Number(rCenter.toFixed(2)),
    Number(Math.hypot(500, 500).toFixed(2)),
  );
});
