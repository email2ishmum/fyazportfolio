import test from 'node:test';
import assert from 'node:assert/strict';
import { STATIONS } from '../data/stations';
import {
  buildSCurvePath,
  computeNavbarScrollState,
  computeWalkerHandoff,
  computeTextFocusOpacity,
  resolveWalkerDirection,
  getActiveNavSection,
  getAlternatingLayout,
} from './pathwayMath';

test('buildSCurvePath scales cleanly for 7 stations (and arbitrary N stations)', () => {
  const anchors = STATIONS.map((_, idx) => ({
    x: idx % 2 === 0 ? 960 : 360,
    y: 240 + idx * 680,
  }));
  const footer = { x: 660, y: 240 + STATIONS.length * 680 };

  const result = buildSCurvePath(anchors, footer);
  assert.ok(result.pathD.startsWith('M 960.0 240.0'));
  assert.equal(result.stationTs.length, STATIONS.length);
  assert.equal(result.stationTs[0], 0);

  for (let i = 1; i < result.stationTs.length; i++) {
    assert.ok(
      result.stationTs[i] > result.stationTs[i - 1],
      `Expected stationTs[${i}] > stationTs[${i - 1}]`,
    );
  }
  assert.ok(result.stationTs[result.stationTs.length - 1] < 1);
});

test('getAlternatingLayout alternates text-left and media-left automatically by index', () => {
  assert.equal(getAlternatingLayout(0), 'text-left');
  assert.equal(getAlternatingLayout(1), 'media-left');
  assert.equal(getAlternatingLayout(2), 'text-left');
  assert.equal(getAlternatingLayout(3), 'media-left');
  assert.equal(getAlternatingLayout(4), 'text-left');
  assert.equal(getAlternatingLayout(5), 'media-left');
  assert.equal(getAlternatingLayout(6), 'text-left');
});

test('computeWalkerHandoff fades walker to 0 at station focal point and restores between stations', () => {
  const stationTs = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9];

  const atStation = computeWalkerHandoff(0.3, stationTs, 0.048);
  assert.equal(atStation.opacity, 0);
  assert.equal(atStation.isHiddenAtStation, true);
  assert.equal(atStation.nearestStationIndex, 2);

  const midSegment = computeWalkerHandoff(0.375, stationTs, 0.048);
  assert.equal(midSegment.opacity, 1);
  assert.equal(midSegment.scale, 1);
  assert.equal(midSegment.isHiddenAtStation, false);
});

test('resolveWalkerDirection flips direction with deadzone hysteresis', () => {
  assert.equal(resolveWalkerDirection(-4.5, 'right'), 'left');
  assert.equal(resolveWalkerDirection(3.2, 'left'), 'right');
  assert.equal(resolveWalkerDirection(0.1, 'left'), 'left');
  assert.equal(resolveWalkerDirection(-0.2, 'right'), 'right');
});

test('getActiveNavSection dynamically resolves navSection from the stations array', () => {
  assert.equal(STATIONS.length, 7);
  assert.equal(getActiveNavSection(0, false, STATIONS), 'journey'); // 01 Intro
  assert.equal(getActiveNavSection(1, false, STATIONS), 'journey'); // 02 Bag-A-Rahmat
  assert.equal(getActiveNavSection(2, false, STATIONS), 'projects'); // 03 Jolkiron
  assert.equal(getActiveNavSection(3, false, STATIONS), 'projects'); // 04 Nexovia IT
  assert.equal(getActiveNavSection(4, false, STATIONS), 'ventures'); // 05 Hurricane Lamps
  assert.equal(getActiveNavSection(5, false, STATIONS), 'impact'); // 06 National Census
  assert.equal(getActiveNavSection(6, false, STATIONS), 'impact'); // 07 Feni Relief
  assert.equal(getActiveNavSection(6, true, STATIONS), 'contact');
});

test('computeTextFocusOpacity keeps hero crisp at top and subtly fades text off-center', () => {
  // Hero starts crisp at scrollY=0 (progress=0) and softens as viewer scrolls away
  assert.equal(computeTextFocusOpacity(0, true), 1);
  assert.equal(computeTextFocusOpacity(0.15, true), 1);
  const heroMidExit = computeTextFocusOpacity(0.55, true);
  assert.ok(heroMidExit > 0.42 && heroMidExit < 1);
  assert.equal(computeTextFocusOpacity(0.95, true), 0.42);

  // Non-hero stations start subtly dimmed while entering, reach 1.0 when centered, then soften exiting
  assert.equal(computeTextFocusOpacity(0, false), 0.42);
  const entering = computeTextFocusOpacity(0.15, false);
  assert.ok(entering > 0.42 && entering < 1);
  assert.equal(computeTextFocusOpacity(0.5, false), 1);
  const exiting = computeTextFocusOpacity(0.85, false);
  assert.ok(exiting > 0.42 && exiting < 1);
  assert.equal(computeTextFocusOpacity(1, false), 0.42);
});

test('computeNavbarScrollState hides on scroll down past 80px, reveals on scroll up, filters 8px jitter, and auto-closes menu on scroll', () => {
  // Below 80px stays visible even when scrolling down
  const nearTopDown = computeNavbarScrollState(60, 10, false, false);
  assert.equal(nearTopDown.isHidden, false);
  assert.equal(nearTopDown.shouldCloseMenu, false);

  // Past 80px scrolling down hides navbar
  const pastThresholdDown = computeNavbarScrollState(140, 100, false, false);
  assert.equal(pastThresholdDown.isHidden, true);
  assert.equal(pastThresholdDown.nextLastScrollY, 140);

  // Micro jitter (< 8px) keeps current state and does not advance lastScrollY
  const tinyUpJitter = computeNavbarScrollState(135, 140, true, false);
  assert.equal(tinyUpJitter.isHidden, true);
  assert.equal(tinyUpJitter.nextLastScrollY, 140);

  // Meaningful scroll up (>= 8px) immediately reveals navbar
  const scrollUp = computeNavbarScrollState(120, 140, true, false);
  assert.equal(scrollUp.isHidden, false);
  assert.equal(scrollUp.nextLastScrollY, 120);

  // Open popover keeps navbar visible on micro jitter and auto-closes once meaningful scroll occurs
  const menuJitter = computeNavbarScrollState(204, 200, false, true);
  assert.equal(menuJitter.isHidden, false);
  assert.equal(menuJitter.shouldCloseMenu, false);

  const menuScrollDown = computeNavbarScrollState(230, 200, false, true);
  assert.equal(menuScrollDown.shouldCloseMenu, true);
  assert.equal(menuScrollDown.isHidden, true);
});

