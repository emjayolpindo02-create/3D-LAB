import assert from 'node:assert/strict';
import test from 'node:test';
import { isTapMovement, MAX_TAP_MOVEMENT_PX } from './cameraController';
import {
  computeWordsPerSecondDurationMs,
  toSpeakableChemistryText,
} from './drNomenVoice';
import { NOMENCLATURE_RULES } from './rulesData';
import { SERVER_ANSWER_KEYS } from './serverAnswerKeys';
import { SUBTOPIC_STEP_BY_STEP } from './stepByStepData';
import {
  FEATURED_LESSON_VIDEO_SRC,
  FEATURED_VIDEO_CHAPTERS,
  getFeaturedChapterForRule,
  isVideoLocked,
  parseExternalVideoUrl,
  VIDEO_LESSON_FORMULAS,
  VIDEO_LESSONS,
  VIDEO_URLS,
  VIDEOS_FOLLOW_RULE_LOCKS,
} from './videoLessonsData';

test('VIDEOS_FOLLOW_RULE_LOCKS defaults to true and isVideoLocked mirrors client-side lock map', () => {
  assert.equal(VIDEOS_FOLLOW_RULE_LOCKS, true);
  assert.equal(isVideoLocked(1), false);
  assert.equal(isVideoLocked(2), true);
  assert.equal(isVideoLocked(3, { 1: false, 2: false, 3: false }), false);
  assert.equal(isVideoLocked(4, { 1: false, 4: true }), true);
});

test('FEATURED_LESSON_VIDEO_SRC points to uploaded MP4 and chapter mapping is ordered', () => {
  assert.equal(FEATURED_LESSON_VIDEO_SRC, '/assets/aistudio/Untitled_design_82605304.mp4');
  assert.equal(FEATURED_VIDEO_CHAPTERS.length, 12);
  for (let i = 1; i < FEATURED_VIDEO_CHAPTERS.length; i++) {
    assert.ok(
      FEATURED_VIDEO_CHAPTERS[i].timeSec > FEATURED_VIDEO_CHAPTERS[i - 1].timeSec,
      'Chapters must be strictly ascending in timestamp',
    );
  }
  assert.equal(getFeaturedChapterForRule(1).timeSec, 8);
  assert.equal(getFeaturedChapterForRule(2).timeSec, 50);
  assert.equal(getFeaturedChapterForRule(3).timeSec, 80);
  assert.equal(getFeaturedChapterForRule(4).timeSec, 90);
  assert.equal(getFeaturedChapterForRule(6).timeSec, 70);
  assert.equal(getFeaturedChapterForRule(null).timeSec, 0);
});

test('VIDEO_URLS has v1..v8 keys and parseExternalVideoUrl handles YouTube, remote/local MP4, empty, and unsafe URLs', () => {
  for (let i = 1; i <= 8; i++) {
    assert.equal(`v${i}` in VIDEO_URLS, true);
  }
  assert.equal(parseExternalVideoUrl(''), null);
  assert.equal(parseExternalVideoUrl('javascript:alert(1)'), null);
  assert.equal(parseExternalVideoUrl('//evil.example.com/video.mp4'), null);

  const localMp4 = parseExternalVideoUrl(FEATURED_LESSON_VIDEO_SRC);
  assert.deepEqual(localMp4, {
    kind: 'mp4',
    src: '/assets/aistudio/Untitled_design_82605304.mp4',
  });

  const ytWatch = parseExternalVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.deepEqual(ytWatch, {
    kind: 'youtube',
    videoId: 'dQw4w9WgXcQ',
    embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
  });

  const ytShort = parseExternalVideoUrl('https://youtu.be/abc123XYZ_0');
  assert.deepEqual(ytShort, {
    kind: 'youtube',
    videoId: 'abc123XYZ_0',
    embedUrl: 'https://www.youtube-nocookie.com/embed/abc123XYZ_0?rel=0',
  });

  const mp4 = parseExternalVideoUrl('https://cdn.example.edu/lessons/subtopic-1.mp4');
  assert.deepEqual(mp4, {
    kind: 'mp4',
    src: 'https://cdn.example.edu/lessons/subtopic-1.mp4',
  });
});

test('All 8 video lessons cover Subtopics 1-8 with hook, one-sentence rule, examples, and assessment CTA recap', () => {
  assert.equal(VIDEO_LESSONS.length, 8);
  VIDEO_LESSONS.forEach((video, idx) => {
    const ruleId = idx + 1;
    assert.equal(video.ruleId, ruleId);
    assert.equal(video.id, `v${ruleId}`);
    assert.ok(video.scenes.length >= 5, `Video ${video.id} should have at least 5 scenes`);
    assert.equal(video.scenes[0].visualKind, 'hook');
    assert.equal(video.scenes[1].visualKind, 'rule');
    assert.ok(video.scenes[1].highlightRule && video.scenes[1].highlightRule.length > 10);

    const lastScene = video.scenes[video.scenes.length - 1];
    assert.equal(lastScene.visualKind, 'recap');
    assert.equal(lastScene.recapPoints?.length, 3);
    assert.match(lastScene.narration, /Now try the assessment!/);
  });
});

test('Zero overlap between VIDEO_LESSON_FORMULAS and assessment pools or mini-quiz practice items', () => {
  for (const rule of NOMENCLATURE_RULES) {
    const serverKey = SERVER_ANSWER_KEYS[rule.id];
    for (const q of rule.assessment) {
      for (const formula of VIDEO_LESSON_FORMULAS) {
        const tokenRe = new RegExp(`\\b${formula.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\b`);
        assert.equal(
          tokenRe.test(q.prompt),
          false,
          `Video formula ${formula} collided with assessment prompt ${q.id}`,
        );
        assert.notEqual(
          serverKey[q.id],
          formula,
          `Video formula ${formula} collided with assessment answer ${q.id}`,
        );
      }
    }
  }

  for (const lesson of Object.values(SUBTOPIC_STEP_BY_STEP)) {
    const mq = lesson.tryItYourself;
    for (const formula of VIDEO_LESSON_FORMULAS) {
      const tokenRe = new RegExp(`\\b${formula.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\b`);
      assert.equal(
        tokenRe.test(mq.prompt),
        false,
        `Video formula ${formula} collided with StepByStep try-it prompt in rule ${lesson.ruleId}`,
      );
      assert.notEqual(
        mq.correctAnswer,
        formula,
        `Video formula ${formula} collided with StepByStep try-it answer in rule ${lesson.ruleId}`,
      );
    }
  }
});

test('Speech duration scales cleanly at ~2.5 words/sec and chemistry speech formatter converts formulas', () => {
  const tenWords = 'one two three four five six seven eight nine ten';
  assert.equal(computeWordsPerSecondDurationMs(tenWords, 1, 2.5), 4000);
  assert.equal(computeWordsPerSecondDurationMs(tenWords, 1.25, 2.5), 3200);
  assert.equal(computeWordsPerSecondDurationMs(tenWords, 0.75, 2.5), 5333);

  assert.equal(toSpeakableChemistryText('H2O'), 'H two O');
  assert.equal(toSpeakableChemistryText('Fe2O3'), 'F E two O three');
  assert.equal(toSpeakableChemistryText('iron (III) oxide'), 'iron three oxide');
  assert.equal(toSpeakableChemistryText('Ca2O2 → CaO'), 'C A two O two gives C A O');
});

test('Tap vs drag uses strictly < 6px threshold', () => {
  assert.equal(MAX_TAP_MOVEMENT_PX, 6);
  assert.equal(isTapMovement(100, 100, 104, 103), true);
  assert.equal(isTapMovement(100, 100, 106, 100), false);
  assert.equal(isTapMovement(100, 100, 105, 104), false);
});
