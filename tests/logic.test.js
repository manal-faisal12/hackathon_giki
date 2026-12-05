import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TREES, answerNode } from '../src/logic/decisionTree.js';
import { triage, isWorsening } from '../src/logic/triage.js';
import { reducer, initialState } from '../src/logic/session.js';
import { FRONT_ZONES, BACK_ZONES } from '../src/logic/bodyZones.js';

// Drive a full session through the reducer.
function run(zone, level, answers, quality = 'stabbing') {
  let s = reducer(initialState, { type: 'START' });
  s = reducer(s, { type: 'CONFIRM_ZONE', zone });
  s = reducer(s, { type: 'CONFIRM_SEVERITY', level, time: 0 });
  s = reducer(s, { type: 'SELECT_QUALITY', quality });
  for (const a of answers) s = reducer(s, { type: 'ANSWER', answer: a });
  return s;
}

test('every body zone has a decision tree', () => {
  for (const z of [...FRONT_ZONES, ...BACK_ZONES]) assert.ok(TREES[z.id], `missing tree for ${z.id}`);
});

test('every tree is well-formed: all `next` links resolve', () => {
  for (const [zone, tree] of Object.entries(TREES)) {
    assert.ok(tree.nodes[tree.start], `${zone}: bad start`);
    for (const [id, node] of Object.entries(tree.nodes)) {
      const outcomes = node.type === 'choice' ? node.options : [node.yes, node.no];
      for (const o of outcomes) {
        if (o.next) assert.ok(tree.nodes[o.next], `${zone}.${id} -> ${o.next} does not exist`);
      }
    }
  }
});

test('DEMO: chest pain -> left arm -> short of breath = RED', () => {
  const s = run('chest', 8, ['yes', 'yes', 'yes']);
  assert.equal(s.step, 'result');
  const t = triage(s);
  assert.equal(t.level, 'red');
  assert.ok(t.redFlags.some((f) => /heart attack/.test(f)));
});

test('chest pain, all no, low severity = GREEN', () => {
  const s = run('chest', 2, ['no', 'no', 'no']);
  assert.equal(triage(s).level, 'green');
});

test('chest pain radiating to arm at level 8 is RED by score alone', () => {
  const s = run('chest', 8, ['yes', 'no', 'no']);
  const t = triage(s);
  assert.equal(t.redFlags.length, 0);
  assert.equal(t.level, 'red'); // 1 base + 2 severity + 3 arm = 6
});

test('headache: sudden + worst ever = RED (possible bleed)', () => {
  const s = run('head', 9, ['yes', 'yes', 'no', 'no']);
  assert.equal(triage(s).level, 'red');
});

test('headache: not sudden, fever + stiff neck = RED (meningitis)', () => {
  const s = run('head', 6, ['no', 'yes', 'yes', 'no', 'no']);
  const t = triage(s);
  assert.equal(t.level, 'red');
  assert.ok(t.redFlags.some((f) => /meningitis/.test(f)));
});

test('mild headache, all no = GREEN', () => {
  const s = run('head', 3, ['no', 'no', 'no', 'no']);
  assert.equal(triage(s).level, 'green');
});

test('abdomen lower-right + worse walking + fever = RED (appendicitis pattern)', () => {
  const s = run('abdomen', 7, ['LR', 'yes', 'yes', 'no', 'no']);
  const t = triage(s);
  assert.equal(t.level, 'red'); // 1 sev + 3 walk + 2 fever = 6
  assert.ok(t.reasons.some((r) => /appendicitis/.test(r)));
});

test('abdomen upper-right after eating, moderate = YELLOW (gallbladder pattern)', () => {
  const s = run('abdomen', 5, ['UR', 'yes', 'no', 'no', 'no']);
  assert.equal(triage(s).level, 'yellow');
});

test('"not sure" never scores or flags', () => {
  const s = run('chest', 3, ['unsure', 'unsure', 'unsure']);
  const t = triage(s);
  assert.equal(t.level, 'green');
  assert.equal(t.redFlags.length, 0);
});

test('lower back with saddle numbness = RED', () => {
  const s = run('lowerBack', 4, ['no', 'yes', 'no', 'no']);
  assert.equal(triage(s).level, 'red');
});

test('left arm checks for cardiac pattern first', () => {
  const s = run('leftArm', 7, ['yes', 'yes']);
  assert.equal(triage(s).level, 'red');
});

test('leg that cannot bear weight and is swollen = RED by score', () => {
  const s = run('rightLeg', 6, ['yes', 'yes', 'yes', 'no']);
  assert.equal(triage(s).level, 'red'); // 1 + 1 + 3 + 2 = 7
});

test('timeline re-check appends entries and worsening raises score', () => {
  let s = run('pelvis', 4, ['no', 'no', 'no']);
  assert.equal(triage(s).level, 'green');
  s = reducer(s, { type: 'RECHECK' });
  s = reducer(s, { type: 'CONFIRM_SEVERITY', level: 6, time: 1 });
  s = reducer(s, { type: 'RECHECK' });
  s = reducer(s, { type: 'CONFIRM_SEVERITY', level: 8, time: 2 });
  assert.deepEqual(s.timeline.map((e) => e.level), [4, 6, 8]);
  assert.equal(s.step, 'result');
  assert.ok(isWorsening(s.timeline));
  assert.equal(triage(s).level, 'yellow'); // 2 sev + 1 worse = 3
});

test('Back button restores previous step', () => {
  let s = run('chest', 8, ['yes']);
  assert.equal(s.nodeId, 'breath');
  s = reducer(s, { type: 'BACK' });
  assert.equal(s.nodeId, 'arm');
  assert.equal(s.answers.length, 0);
});

test('invalid answers throw', () => {
  assert.throws(() => answerNode('chest', 'arm', 'maybe'));
  assert.throws(() => answerNode('abdomen', 'where', 'XX'));
});
