import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { StepChange } from '../src/lib/stepChange.ts';

/** Stands in for the prayer screen: a tap asks for the step after the one showing. */
function screen(startAt, stepCount) {
  const change = new StepChange(180);
  const state = { index: startAt };
  const move = (by) => change.start(state.index + by, stepCount, (target) => { state.index = target; });
  return { state, change, next: () => move(1), back: () => move(-1) };
}

test('moving between prayers', async (t) => {
  t.beforeEach(() => mock.timers.enable({ apis: ['setTimeout'] }));
  t.afterEach(() => mock.timers.reset());

  await t.test('a double tap just before the last prayer stops on the last prayer', () => {
    const s = screen(8, 10);
    assert.equal(s.next(), true);
    mock.timers.tick(90);
    assert.equal(s.next(), false);
    mock.timers.tick(1000);
    assert.equal(s.state.index, 9);
  });

  await t.test('a double tap back from the second prayer stops on the first', () => {
    const s = screen(1, 10);
    s.back();
    s.back();
    mock.timers.tick(1000);
    assert.equal(s.state.index, 0);
  });

  await t.test('there is nothing beyond either end', () => {
    assert.equal(screen(9, 10).next(), false);
    assert.equal(screen(0, 10).back(), false);
  });

  await t.test('separate taps each move one prayer', () => {
    const s = screen(0, 10);
    for (let i = 0; i < 3; i += 1) {
      s.next();
      mock.timers.tick(200);
    }
    assert.equal(s.state.index, 3);
  });

  await t.test('leaving during a change stops it', () => {
    const s = screen(4, 10);
    s.next();
    s.change.cancel();
    mock.timers.tick(1000);
    assert.equal(s.state.index, 4);
    assert.equal(s.change.pending, false);
  });
});
