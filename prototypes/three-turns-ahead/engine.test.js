const test = require('node:test'), assert = require('node:assert');
const G = require('./engine.js');
const blank = (units) => { // 빈 전장
  const s = G.create({ seed: 1 });
  Object.assign(s, { rocks: [], pits: [], spawns: [], homes: [{ x: 0, y: 7, hp: 2 }, { x: 7, y: 7, hp: 2 }, { x: 7, y: 5, hp: 2 }], units });
  return s;
};
const us = (id, x, y) => ({ id, side: 'us', x, y, hp: 3, max: 3 });
const foe = (id, type, x, y, atk) => ({ id, side: 'foe', type, x, y, hp: G.FOE[type].hp, max: G.FOE[type].hp, atk });

test('같은 전장과 계획이면 결과가 같다', () => {
  const run = () => { const s = G.create({ seed: 5 }); while (!s.over) G.step(s); return JSON.stringify(s); };
  assert.equal(run(), run());
});
test('가까운 턴의 명령은 잠긴다', () => {
  const s = G.create({ seed: 1 }), o = { move: { x: 0, y: 0 } };
  assert.equal(G.setPlan(s, 'A', 1, o), false); assert.equal(G.setPlan(s, 'A', 2, o), true);
  assert.equal(G.setPlan(s, 'B', 2, o), false); assert.equal(G.setPlan(s, 'B', 3, o), true);
});
test('지연 없는 판은 이번 턴부터 명령할 수 있다', () => {
  const s = G.create({ seed: 1, lag: false }); assert.equal(G.canEdit(s, 'B', 1), true);
});
test('맞은 적의 공격은 1턴 밀린다', () => {
  const s = blank([us('A', 3, 5), us('B', 0, 0), us('C', 1, 0), foe('e1', 'brute', 3, 3, { dir: 1, at: 2 })]);
  s.plan.A[1] = { act: { dir: 0 } }; G.step(s, true);
  const e = G.get(s, 'e1'); assert.equal(e.atk.at, 3); assert.equal(e.hp, 3); assert.equal(e.y, 2);
});
test('교란은 공격을 2턴 미룬다', () => {
  const s = blank([us('A', 0, 0), us('B', 1, 0), us('C', 3, 5), foe('e1', 'biter', 3, 3, { dir: 1, at: 1 })]);
  s.plan.C[1] = { act: { at: { x: 3, y: 3 } } }; G.step(s, true); assert.equal(G.get(s, 'e1').atk.at, 3);
});
test('맞은 분대의 예약 명령은 1턴 밀린다', () => {
  const s = blank([us('A', 3, 3), us('B', 0, 0), us('C', 1, 0), foe('e1', 'biter', 3, 2, { dir: 2, at: 1 })]);
  s.plan.A[2] = { move: { x: 4, y: 3 } }; G.step(s, true);
  assert.equal(s.plan.A[2], undefined); assert.ok(s.plan.A[3]);
});
test('적은 서로를 때릴 수 있다', () => {
  const s = blank([us('A', 0, 0), us('B', 1, 0), us('C', 2, 0), foe('e1', 'biter', 3, 3, { dir: 1, at: 1 }), foe('e2', 'biter', 4, 3, null)]);
  G.step(s, true); assert.equal(G.get(s, 'e2').hp, 1); assert.equal(s.stats.ff, 1);
});
test('구덩이로 밀린 적은 쓰러진다', () => {
  const s = blank([us('A', 3, 5), us('B', 0, 0), us('C', 1, 0), foe('e1', 'brute', 3, 3, null)]); s.pits = [[3, 2]];
  s.plan.A[1] = { act: { dir: 0 } }; G.step(s, true); assert.equal(G.get(s, 'e1').hp, 0);
});
test('적은 가나다 순서로 공격하고, 순서 목록이 실제 순서와 같다', () => {
  const s = blank([us('A', 0, 0), us('B', 1, 0), us('C', 3, 5), foe('e1', 'biter', 3, 3, { dir: 1, at: 1 }), foe('e2', 'biter', 5, 3, { dir: 3, at: 1 })]);
  s.plan.A[1] = { move: { x: 0, y: 1 } };
  const q = G.sequence(G.step(s, true));
  assert.deepEqual(q.map(x => x.who), ['돌격조', '가 물어뜯는 놈', '나 물어뜯는 놈']);
  assert.deepEqual(q[1].out, ['빗나감']);
});
test('한 턴에 두 번 맞아도 명령은 1턴만 밀린다', () => {
  const s = blank([us('A', 3, 3), us('B', 0, 0), us('C', 1, 0), foe('e1', 'biter', 3, 2, { dir: 2, at: 1 }), foe('e2', 'biter', 3, 4, { dir: 0, at: 1 })]);
  s.plan.A[2] = { move: { x: 4, y: 3 } }; G.step(s, true); assert.deepEqual(Object.keys(s.plan.A), ['3']);
});
test('시작부터 기운 전장은 나오지 않고, 두 방식의 지형이 같다', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const s = G.create({ seed }), z = G.create({ seed, lag: false }), hp = x => x.homes.reduce((a, h) => a + h.hp, 0);
    assert.deepEqual([s.homes, s.rocks, s.pits], [z.homes, z.rocks, z.pits]);
    while (!s.over && s.turn <= 3) G.step(s);
    assert.ok(hp(s) >= 8, `전장 ${seed}`);
  }
});
