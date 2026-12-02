import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE, buildResumeDownloadTarget } from '../config/profile';
import { STATIONS, buildGalleryImageAlt, resolveGalleryImageUrl } from '../data/stations';
import { computeVideoPreloadPlan, getYouTubeEmbedUrl } from './mediaRegistry';

const R2_PREFIX = 'https://assets.fyaz.dpdns.org/';

test('PROFILE and all 7 stations point to live Cloudflare R2 URLs', () => {
  assert.equal(PROFILE.walkerImageUrl, `${R2_PREFIX}videos/walker.webp`);
  assert.equal(PROFILE.resumePdfUrl, `${R2_PREFIX}docs/Fyaz-Bin-Yousuf-Resume.pdf`);
  assert.equal(STATIONS.length, 7);

  for (const station of STATIONS) {
    assert.ok(
      station.mediaSrc.startsWith(`${R2_PREFIX}videos/`),
      `Expected ${station.id} mediaSrc to use R2: ${station.mediaSrc}`,
    );
    for (const photo of station.showcase?.gallery ?? []) {
      const resolvedUrl = resolveGalleryImageUrl(photo);
      assert.ok(
        resolvedUrl.startsWith(`${R2_PREFIX}images/`),
        `Expected ${station.id} gallery photo ${photo.id} to use R2: ${resolvedUrl}`,
      );
      const alt = buildGalleryImageAlt(station.heading, photo.caption);
      assert.ok(alt.includes(station.heading) && alt.includes(photo.caption));
    }
    const externalLinks = [
      station.primaryExternalLink?.url,
      station.showcase?.doi?.url,
      station.showcase?.secondaryPublication?.url,
      station.showcase?.paperUrl,
      station.showcase?.liveUrl?.url,
    ].filter((u): u is string => Boolean(u));

    for (const url of externalLinks) {
      assert.ok(
        url.startsWith('https://'),
        `Expected ${station.id} external link to be a valid HTTPS URL: ${url}`,
      );
    }
  }
});

test('resolveGalleryImageUrl safely resolves url || src || image without undefined', () => {
  assert.equal(
    resolveGalleryImageUrl({ src: 'https://assets.fyaz.dpdns.org/images/a.jpg', url: 'https://assets.fyaz.dpdns.org/images/b.jpg' }),
    'https://assets.fyaz.dpdns.org/images/b.jpg',
  );
  assert.equal(
    resolveGalleryImageUrl({ src: 'https://assets.fyaz.dpdns.org/images/a.jpg' }),
    'https://assets.fyaz.dpdns.org/images/a.jpg',
  );
  assert.equal(
    resolveGalleryImageUrl({ src: '', image: 'https://assets.fyaz.dpdns.org/images/c.jpg' }),
    'https://assets.fyaz.dpdns.org/images/c.jpg',
  );
  assert.equal(resolveGalleryImageUrl(null), '');
  assert.equal(
    buildGalleryImageAlt('JOLKIRON', 'SFURON 2026 Showcase'),
    'JOLKIRON — SFURON 2026 Showcase',
  );
  assert.equal(buildGalleryImageAlt('JOLKIRON', ''), 'JOLKIRON — Project snapshot');
});

test('buildResumeDownloadTarget appends cache-busting timestamp to Cloudflare R2 PDF URL', () => {
  const target = buildResumeDownloadTarget(PROFILE.resumePdfUrl, 1700000000123);
  assert.equal(
    target.href,
    'https://assets.fyaz.dpdns.org/docs/Fyaz-Bin-Yousuf-Resume.pdf?v=1700000000123',
  );
  assert.equal(target.filename, 'Fyaz-Bin-Yousuf-Resume.pdf');

  const withQuery = buildResumeDownloadTarget(
    'https://assets.fyaz.dpdns.org/docs/Fyaz-Bin-Yousuf-Resume.pdf?download=1',
    1700000000456,
  );
  assert.equal(
    withQuery.href,
    'https://assets.fyaz.dpdns.org/docs/Fyaz-Bin-Yousuf-Resume.pdf?download=1&v=1700000000456',
  );
});

test('computeVideoPreloadPlan targets active + next station with live R2 video URLs and never preloads drawer demo videos', () => {
  const plan0 = computeVideoPreloadPlan(STATIONS, 0);
  assert.deepEqual(plan0.autoPreloadIndices, [0, 1]);
  assert.equal(plan0.nextVideoHref, 'https://assets.fyaz.dpdns.org/videos/02-site.mp4');

  const plan3 = computeVideoPreloadPlan(STATIONS, 3);
  assert.deepEqual(plan3.autoPreloadIndices, [3, 4]);
  assert.equal(plan3.nextVideoHref, 'https://assets.fyaz.dpdns.org/videos/05-hurricane.mp4');

  const planLast = computeVideoPreloadPlan(STATIONS, STATIONS.length - 1);
  assert.deepEqual(planLast.autoPreloadIndices, [STATIONS.length - 1]);
  assert.equal(planLast.nextVideoHref, null);

  const jolkiron = STATIONS.find((s) => s.id === 'jolkiron');
  assert.equal(
    jolkiron?.showcase?.demoVideoUrl,
    'https://assets.fyaz.dpdns.org/videos/jolkiron-demo.mp4',
  );
  assert.equal(
    jolkiron?.showcase?.demoVideoPoster,
    'https://assets.fyaz.dpdns.org/images/jolkiron-expo.jpg',
  );

  for (let i = 0; i < STATIONS.length; i++) {
    const plan = computeVideoPreloadPlan(STATIONS, i);
    assert.notEqual(
      plan.nextVideoHref,
      'https://assets.fyaz.dpdns.org/videos/jolkiron-demo.mp4',
    );
  }
});

test('getYouTubeEmbedUrl converts watch/short URLs and returns null for direct MP4s', () => {
  assert.equal(
    getYouTubeEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
  );
  assert.equal(
    getYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
  );
  assert.equal(
    getYouTubeEmbedUrl('https://assets.fyaz.dpdns.org/videos/03-jolkiron.mp4'),
    null,
  );
});
