// Singapore is eight hours ahead of UTC, which is where the old count went wrong.
process.env.TZ = 'Asia/Singapore';

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EMPTY_STREAK, activeCount, completeDay, localDayKey, parseStreak } from '../src/lib/streak.ts';

const at = (text) => new Date(`${text}:00`);
const pray = (times, start = EMPTY_STREAK) => times.reduce((streak, time) => completeDay(streak, at(time)), start);

test('the tests run on Singapore time', () => {
  assert.equal(new Date('2027-01-04T23:00:00Z').getHours(), 7);
  assert.equal(localDayKey(new Date('2027-01-04T23:00:00Z')), '2027-01-05');
});

test('evening, early morning, evening counts three days', () => {
  assert.equal(pray(['2027-01-04T21:00', '2027-01-05T07:00', '2027-01-06T21:00']).count, 3);
});

test('early morning, then the next evening counts two days', () => {
  assert.equal(pray(['2027-01-04T07:00', '2027-01-05T21:00']).count, 2);
});

test('twice on one day counts once, even either side of 08:00', () => {
  assert.equal(pray(['2027-01-04T06:30', '2027-01-04T21:00']).count, 1);
});

test('just before and just after midnight are two days', () => {
  assert.equal(pray(['2027-01-04T23:59', '2027-01-05T00:01']).count, 2);
});

test('the streak runs across the end of a month and a year', () => {
  assert.equal(pray(['2026-12-31T21:00', '2027-01-01T07:00']).count, 2);
  assert.equal(pray(['2028-02-28T21:00', '2028-02-29T07:00', '2028-03-01T07:00']).count, 3);
});

test('a missed day starts again at one', () => {
  const streak = pray(['2027-01-04T21:00', '2027-01-05T21:00', '2027-01-07T07:00']);
  assert.equal(streak.count, 1);
});

test('the home screen stops showing a streak once a whole day is missed', () => {
  const streak = pray(['2027-01-04T21:00', '2027-01-05T21:00']);
  assert.equal(activeCount(streak, at('2027-01-05T22:00')), 2);
  assert.equal(activeCount(streak, at('2027-01-06T23:00')), 2);
  assert.equal(activeCount(streak, at('2027-01-07T00:01')), 0);
  assert.equal(activeCount(EMPTY_STREAK, at('2027-01-07T00:01')), 0);
});

test('a streak saved by the earlier version carries on', () => {
  // The old version saved the UTC day: 07:00 on 5 January was saved as 4 January.
  const earlyMorning = parseStreak('{"count":5,"lastDate":"2027-01-04"}');
  assert.equal(completeDay(earlyMorning, at('2027-01-06T21:00')).count, 6);
  const evening = parseStreak('{"count":5,"lastDate":"2027-01-05"}');
  assert.equal(completeDay(evening, at('2027-01-06T07:00')).count, 6);
  assert.equal(completeDay(evening, at('2027-01-05T22:00')).count, 5);
  assert.equal(completeDay(evening, at('2027-01-08T07:00')).count, 1);
});

test('broken saved data is ignored', () => {
  for (const raw of [null, '', 'not json', 'null', '[]', '{"count":"5","lastDate":"2027-01-04"}', '{"count":3}']) {
    assert.deepEqual(parseStreak(raw), EMPTY_STREAK);
  }
  assert.equal(completeDay({ count: 4, lastDate: 'nonsense' }, at('2027-01-05T07:00')).count, 1);
  const saved = completeDay(EMPTY_STREAK, at('2027-01-05T07:00'));
  assert.deepEqual(parseStreak(JSON.stringify(saved)), saved);
});
