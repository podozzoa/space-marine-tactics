const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const G = require('./engine.js'), P = require('./playtest.js');
const over = (seed, lag) => { const s = G.create({ seed, lag }); while (!s.over) G.step(s); return s; };

test('모든 전장을 홀수와 짝수 번호가 서로 다른 방식으로 한다', () => {
  const a = P.schedule(1), b = P.schedule(2);
  assert.deepEqual(a.map(g => g.seed), b.map(g => g.seed));
  a.forEach((g, i) => assert.notEqual(g.lag, b[i].lag));
  for (const x of [a, b]) assert.equal(x.filter(g => g.lag).length, 2);
});
test('네 판, 전체 질문, 추가 판 순서로 이어진다', () => {
  const p = { no: 1, games: [], final: {} };
  for (let i = 0; i < 4; i++) {
    const g = P.stage(p); assert.equal(g.k, 'game'); assert.equal(g.n, i + 1);
    p.pending = P.record(over(g.seed, g.lag), 60000); assert.equal(P.stage(p).k, 'result');
    p.games.push(p.pending); p.pending = null;
  }
  assert.equal(P.stage(p).k, 'final'); p.finalDone = true;
  assert.equal(P.stage(p).k, 'choice'); p.choice = 'now';
  const g = P.stage(p); assert.equal(g.extra, true); assert.equal(g.lag, false);
  p.games.push(P.record(over(g.seed, g.lag), 60000)); assert.equal(P.stage(p).k, 'end');
});
test('결과 글에 모든 판과 답이 들어간다', () => {
  const r = P.record(over(65, true), 125000); Object.assign(r.ans, { tense: '많았다', cause: '포격을\n늦게 예약했다' });
  const t = P.report({ no: 3, games: [r], final: {}, quit: true, left: '2번째 판 4턴' });
  for (const w of ['테스터 3번', '중간에 그만둠', '2번째 판 4턴', '예약하는 판, 전장 65', '많았다', '포격을 늦게 예약했다', '무응답']) assert.ok(t.includes(w), w);
  assert.ok(!/undefined|NaN/.test(t));
});
test('미리 예약한 명령, 밀린 명령, 빗나간 명령을 센다', () => {
  const s = G.create({ seed: 1 }), u = (id, x, y) => ({ id, side: 'us', x, y, hp: 3, max: 3 });
  Object.assign(s, { rocks: [], pits: [], spawns: [], homes: [{ x: 0, y: 7, hp: 2 }, { x: 7, y: 7, hp: 2 }, { x: 7, y: 5, hp: 2 }],
    units: [u('A', 3, 3), u('B', 0, 0), u('C', 1, 0), { id: 'e1', side: 'foe', type: 'biter', x: 3, y: 2, hp: 2, max: 2, atk: { dir: 2, at: 1 } }] });
  G.setPlan(s, 'A', 2, { move: { x: 4, y: 3 } }); // 가장 빠른 턴
  G.setPlan(s, 'C', 3, { act: { at: { x: 7, y: 0 } } }); // 한 턴 여유, 닿지 않는 칸
  for (let i = 0; i < 3; i++) G.step(s, true);
  assert.deepEqual([s.stats.orders, s.stats.early, s.stats.slips, s.stats.fails], [2, 1, 1, 1]);
});
test('playtest.html이 최신이다 (아니면 node build.js)', () => {
  assert.equal(fs.readFileSync(path.join(__dirname, 'playtest.html'), 'utf8'), require('./build.js').build());
});
