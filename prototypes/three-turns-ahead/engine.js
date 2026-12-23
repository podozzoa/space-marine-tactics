// 규칙 엔진 v2. 화면과 무관하다. 같은 전장 번호와 같은 계획이면 항상 같은 결과가 나온다.
(function (root) {
  const N = 8, LAST = 8, LOSE = 3;
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  // lead: 이만큼 가까운 미래는 이미 명령이 나가서 고칠 수 없다
  const SQUAD = {
    A: { name: '돌격조', act: '돌진', hp: 3, move: 4, lead: 1 },
    B: { name: '포격조', act: '포격', hp: 3, move: 2, lead: 2, min: 2, max: 5 },
    C: { name: '통신조', act: '교란', hp: 3, move: 3, lead: 1, min: 1, max: 3 }
  };
  const FOE = {
    biter:   { name: '물어뜯는 놈', hp: 2, move: 3, lead: 1, dmg: 1 },
    spitter: { name: '뱉는 놈', hp: 2, move: 2, lead: 2, dmg: 1 },
    brute:   { name: '부수는 놈', hp: 4, move: 2, lead: 2, dmg: 2 }
  };
  const JAM = 2;
  const inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
  const at = (s, x, y) => s.units.find(u => u.hp > 0 && u.x === x && u.y === y);
  const home = (s, x, y) => s.homes.find(h => h.hp > 0 && h.x === x && h.y === y);
  const rock = (s, x, y) => s.rocks.some(r => r[0] === x && r[1] === y);
  const pit = (s, x, y) => s.pits.some(r => r[0] === x && r[1] === y);
  const free = (s, x, y) => inb(x, y) && !at(s, x, y) && !home(s, x, y) && !rock(s, x, y) && !pit(s, x, y);
  const man = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const get = (s, id) => s.units.find(u => u.id === id);
  // 적은 나온 순서대로 가, 나, 다가 붙고, 같은 턴에는 그 순서로 공격한다
  const tagOf = id => SQUAD[id] ? SQUAD[id].name : '가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허'[id.slice(1) - 1] || id.slice(1);
  const nameOf = u => u.side === 'us' ? SQUAD[u.id].name : `${FOE[u.type].name}(${tagOf(u.id)})`;
  function rnd(s) { s.rng = (s.rng * 1103515245 + 12345) & 0x7fffffff; return s.rng / 0x7fffffff; }

  function flood(s, u, max) { // 같은 편은 지나갈 수 있지만 멈출 수는 없다
    const d = new Map([[u.y * N + u.x, 0]]), q = [[u.x, u.y]], prev = new Map();
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i], k = y * N + x, c = d.get(k); if (c >= max) continue;
      for (const [dx, dy] of DIR) {
        const nx = x + dx, ny = y + dy, nk = ny * N + nx;
        if (!inb(nx, ny) || d.has(nk)) continue;
        const o = at(s, nx, ny);
        if (!(free(s, nx, ny) || (o && o.side === u.side))) continue;
        d.set(nk, c + 1); prev.set(nk, k); q.push([nx, ny]);
      }
    }
    const stop = [...d.keys()].filter(k => k === u.y * N + u.x || !at(s, k % N, (k / N) | 0));
    return { d, prev, stop };
  }
  const pathOf = (f, k) => { const p = []; for (; f.prev.has(k); k = f.prev.get(k)) p.unshift({ x: k % N, y: (k / N) | 0 }); return p; };

  // 같은 번호는 두 방식에서 같은 지형이 되도록, 고르기는 항상 예약하는 판으로 한다
  function create(opt = {}) {
    const seed = opt.seed || 1, lag = opt.lag !== false;
    for (let tries = 0; ; tries++) {
      const s = build(seed, true, tries); if (!s || (tries < 400 && !fairStart(s))) continue;
      return lag ? s : build(seed, false, tries);
    }
  }
  // 아무 명령도 내리지 않았을 때의 피해로, 시작부터 기운 전장과 가만히 있어도 이기는 전장을 거른다
  function fairStart(s) {
    if (s.homes.filter(h => h.y <= 3).length > FAIR.front) return false;
    const c = clone(s), hp = () => c.homes.reduce((a, h) => a + h.hp, 0), full = hp(); let early = 0;
    while (!c.over) { const t = c.turn; step(c); if (t === 3) early = full - hp(); }
    return early >= FAIR.min && early <= FAIR.max && !c.over.win && c.turn >= FAIR.last;
  }
  function build(seed, lag, tries) {
      const s = { seed, lag, turn: 1, rng: (seed * 7919 + tries * 104729) & 0x7fffffff, over: null, n: 1, log: [],
        units: [], homes: [], rocks: [], pits: [], spawns: [], plan: { A: {}, B: {}, C: {} }, stats: { kills: 0, delayed: 0, ff: 0, edits: 0, orders: 0, early: 0, slips: 0, fails: 0 } };
      for (let i = 0; i < 5; i++) rnd(s);
      const spots = []; for (let y = 1; y < 7; y++) for (let x = 0; x < N; x++) spots.push([x, y]);
      const take = (lo, hi, ok = () => true) => { for (let i = 0; i < 200; i++) { const j = (rnd(s) * spots.length) | 0, p = spots[j]; if (p && p[1] >= lo && p[1] <= hi && ok(p)) { spots.splice(j, 1); return p; } } return null; };
      let ok = true;
      for (let i = 0; i < 5; i++) { const p = take(3, 6, p => !s.homes.some(h => Math.abs(h.x - p[0]) + Math.abs(h.y - p[1]) < 2)); if (!p) { ok = false; break; } s.homes.push({ x: p[0], y: p[1], hp: 2 }); }
      if (!ok) return null;
      for (let i = 0; i < 4; i++) s.rocks.push(take(1, 6)); for (let i = 0; i < 3; i++) s.pits.push(take(1, 5));
      const xs = [2, 4, 6]; ['A', 'B', 'C'].forEach((id, i) => s.units.push({ id, side: 'us', x: xs[i] - (rnd(s) < .5 ? 1 : 0), y: 7, hp: 3, max: 3 }));
      const f = flood(s, s.units[0], 99); let open = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!rock(s, x, y) && !pit(s, x, y) && !home(s, x, y)) { open++; if (!f.d.has(y * N + x)) ok = false; }
      if (!ok) return null;
      for (const t of s.lag ? START : START0) { const p = edge(s); if (p) add(s, t, p); }
      think(s); plantSpawns(s);
      return s;
  }
  const edge = s => { for (let i = 0; i < 60; i++) { const x = (rnd(s) * N) | 0, y = rnd(s) < .7 ? 0 : 1; if (free(s, x, y) && !s.spawns.some(p => p.x === x && p.y === y)) return { x, y }; } return null; };
  function add(s, type, p) { const u = { id: 'e' + s.n++, side: 'foe', type, x: p.x, y: p.y, hp: FOE[type].hp, max: FOE[type].hp, atk: null }; s.units.push(u); return u; }
  // 턴 시작에 상륙 지점이 보이고, 그 턴이 끝날 때 내려온다
  const START = ['biter', 'spitter'], START0 = ['biter', 'spitter', 'biter'], FAIR = { min: 1, max: 2, front: 2, last: 7 };
  const WAVES = { 1: ['biter'], 2: ['brute', 'biter'], 3: ['biter', 'biter'], 4: ['spitter', 'brute'], 5: ['biter', 'biter', 'biter'], 6: ['biter', 'biter', 'biter'] };
  const WAVES0 = { 2: ['biter'], 4: ['brute'], 5: ['spitter'], 6: ['biter'] }; // 지연 없는 판은 적이 매 턴 공격하므로 수를 줄인다
  function plantSpawns(s) { s.spawns = []; for (const t of (s.lag ? WAVES : WAVES0)[s.turn] || []) { const p = edge(s); if (p) s.spawns.push({ ...p, type: t }); } }

  // ---- 공격이 닿는 칸 ----
  function reachOf(s, u, dir, type) {
    const [dx, dy] = DIR[dir];
    if (type === 'spitter') {
      const line = [];
      for (let i = 1; i < N; i++) { const x = u.x + dx * i, y = u.y + dy * i; if (!inb(x, y)) break; line.push({ x, y }); if (at(s, x, y) || home(s, x, y) || rock(s, x, y)) break; }
      return { cells: line.slice(-1), line };
    }
    const cells = []; for (let i = 1; i <= (type === 'brute' ? 2 : 1); i++) { const x = u.x + dx * i, y = u.y + dy * i; if (inb(x, y)) cells.push({ x, y }); }
    return { cells, line: cells };
  }
  // ---- 피해와 밀기 ----
  function hurt(s, x, y, dmg, ev, by) {
    const h = home(s, x, y), u = at(s, x, y);
    if (h) { h.hp = Math.max(0, h.hp - dmg); ev.push({ k: 'home', x, y, dmg, hp: h.hp }); note(s, ev, h.hp ? '대피소가 부서지고 있습니다' : '대피소가 무너졌습니다', 'bad'); }
    if (u) {
      u.hp = Math.max(0, u.hp - dmg); ev.push({ k: 'hurt', id: u.id, x, y, dmg, hp: u.hp });
      if (by && by.side === 'foe' && u.side === 'foe') { s.stats.ff++; note(s, ev, `${nameOf(by)}이 ${nameOf(u)}을 때렸습니다`, 'good'); }
      if (u.hp) slip(s, u, 1, ev, '피격'); else die(s, u, ev);
    }
  }
  function die(s, u, ev) { u.hp = 0; ev.push({ k: 'dead', id: u.id }); if (u.side === 'foe') { s.stats.kills++; } else s.plan[u.id] = {}; note(s, ev, `${nameOf(u)} ${u.side === 'foe' ? '처치' : '전투 불능'}`, u.side === 'foe' ? 'good' : 'bad'); }
  function slip(s, u, n, ev, why) { // 맞으면 시간표가 밀린다. 한 턴에 같은 이유로 한 번만
    const key = why; u.slipped = u.slipped || {}; if (u.slipped[key]) return; u.slipped[key] = 1;
    if (u.side === 'foe') { if (!u.atk) return; u.atk.at += n; s.stats.delayed += n; ev.push({ k: 'slip', id: u.id, n }); }
    else {
      const old = s.plan[u.id], nw = {}; let any = false;
      for (const t of Object.keys(old).map(Number)) { if (t > s.turn) { nw[t + n] = old[t]; any = true; } else nw[t] = old[t]; }
      s.plan[u.id] = nw; if (any) { s.stats.slips++; ev.push({ k: 'slip', id: u.id, n }); note(s, ev, `${nameOf(u)}가 맞아 예정된 명령이 ${n}턴 밀렸습니다`, 'bad'); }
    }
  }
  const note = (s, ev, t, tone) => { const e = { turn: s.turn, t, tone }; s.log.push(e); ev.push({ k: 'log', ...e }); };
  function push(s, u, dx, dy, ev) {
    const x = u.x + dx, y = u.y + dy;
    if (inb(x, y) && pit(s, x, y)) { ev.push({ k: 'move', id: u.id, path: [{ x, y }], push: true }); u.x = x; u.y = y; note(s, ev, `${nameOf(u)} 구덩이로 추락`, u.side === 'foe' ? 'good' : 'bad'); die(s, u, ev); return; }
    if (free(s, x, y)) { u.x = x; u.y = y; ev.push({ k: 'move', id: u.id, path: [{ x, y }], push: true }); return; }
    if (inb(x, y)) hurt(s, x, y, 1, ev); if (u.hp > 0) hurt(s, u.x, u.y, 1, ev);
  }

  // ---- 우리 명령 실행 ----
  function runOrder(s, u, o, ev) {
    const S = SQUAD[u.id];
    if (o.move && (o.move.x !== u.x || o.move.y !== u.y)) {
      const f = flood(s, u, S.move); let k = o.move.y * N + o.move.x;
      if (!f.stop.includes(k)) { k = f.stop.slice().sort((a, b) => (man({ x: a % N, y: (a / N) | 0 }, o.move) - man({ x: b % N, y: (b / N) | 0 }, o.move)) || f.d.get(a) - f.d.get(b))[0]; s.stats.fails++; note(s, ev, `${S.name}: 길이 막혀 가까운 칸으로 이동`, 'bad'); ev.push({ k: 'fail', t: '길이 막혀 가까운 칸으로' }); }
      const p = pathOf(f, k); if (p.length) { ev.push({ k: 'move', id: u.id, path: p }); u.x = p[p.length - 1].x; u.y = p[p.length - 1].y; }
    }
    if (!o.act) return;
    if (u.id === 'A') {
      const [dx, dy] = DIR[o.act.dir], path = []; let x = u.x, y = u.y, t = null;
      for (let i = 0; i < 3; i++) { const nx = x + dx, ny = y + dy; if (free(s, nx, ny)) { x = nx; y = ny; path.push({ x, y }); if (i === 2) break; } else { t = inb(nx, ny) ? at(s, nx, ny) : null; break; } }
      if (!t && path.length === 3 && inb(x + dx, y + dy)) t = at(s, x + dx, y + dy);
      if (path.length) { ev.push({ k: 'move', id: 'A', path, dash: true }); u.x = x; u.y = y; }
      if (t) { ev.push({ k: 'bump', id: 'A', dir: o.act.dir }); const tid = t.id; hurt(s, t.x, t.y, 1, ev); if (t.hp > 0) push(s, get(s, tid), dx, dy, ev); }
    } else if (u.id === 'B') {
      const p = o.act.at, d = man(u, p);
      if (d < S.min || d > S.max) { s.stats.fails++; note(s, ev, `${S.name}: 사거리를 벗어나 쏘지 못했습니다`, 'bad'); ev.push({ k: 'fail', t: '사거리를 벗어남' }); return; }
      ev.push({ k: 'shell', id: 'B', at: p });
      hurt(s, p.x, p.y, 2, ev); for (const [dx, dy] of DIR) if (inb(p.x + dx, p.y + dy)) { const t = at(s, p.x + dx, p.y + dy); if (t) hurt(s, t.x, t.y, 1, ev); }
    } else {
      const p = o.act.at, d = man(u, p), t = at(s, p.x, p.y);
      if (d > S.max) { s.stats.fails++; note(s, ev, `${S.name}: 교란 거리를 벗어났습니다`, 'bad'); ev.push({ k: 'fail', t: '교란 거리를 벗어남' }); return; }
      ev.push({ k: 'jam', id: 'C', at: p });
      if (t && t.side === 'foe' && t.atk) { slip(s, t, JAM, ev, '교란'); note(s, ev, `${nameOf(t)}의 공격이 ${JAM}턴 밀렸습니다`, 'good'); }
      else { s.stats.fails++; note(s, ev, `${S.name}: 교란할 공격이 없습니다`, 'bad'); ev.push({ k: 'fail', t: '교란할 공격이 없음' }); }
    }
  }
  // ---- 한 턴. blind면 적의 새 판단과 상륙을 빼고 이미 보이는 것만 계산한다 ----
  function step(s, blind) {
    if (s.over) return [];
    const ev = []; for (const u of s.units) u.slipped = null;
    for (const id of ['A', 'B', 'C']) {
      const u = get(s, id), o = s.plan[id][s.turn]; if (!o || u.hp <= 0) continue;
      s.stats.orders++; if (o.early) s.stats.early++; ev.push({ k: 'order', id }); runOrder(s, u, o, ev); delete s.plan[id][s.turn];
    }
    for (const u of s.units.filter(u => u.side === 'foe')) {
      if (u.hp <= 0 || !u.atk || u.atk.at > s.turn) continue;
      const r = reachOf(s, u, u.atk.dir, u.type); u.atk = null; ev.push({ k: 'bite', id: u.id, type: u.type, line: r.line, cells: r.cells });
      for (const c of r.cells) hurt(s, c.x, c.y, FOE[u.type].dmg, ev, u);
    }
    if (!blind && s.spawns.length) ev.push({ k: 'land', n: s.spawns.length });
    if (!blind) for (const p of s.spawns) {
      const o = at(s, p.x, p.y);
      if (o) { hurt(s, p.x, p.y, 1, ev); note(s, ev, '상륙 지점을 막았습니다', 'good'); }
      else { const u = add(s, p.type, p); ev.push({ k: 'spawn', id: u.id }); }
    }
    s.spawns = [];
    const down = s.homes.filter(h => !h.hp).length;
    if (down >= LOSE) s.over = { win: false, why: `대피소 ${down}곳이 무너졌습니다` };
    else if (!s.units.some(u => u.side === 'us' && u.hp > 0)) s.over = { win: false, why: '모든 분대가 쓰러졌습니다' };
    else if (s.turn >= LAST) s.over = { win: true, why: `${LAST}턴을 버텨 대피소 ${5 - down}곳을 지켰습니다` };
    if (s.over) { ev.push({ k: 'over' }); return ev; }
    s.turn++;
    if (!blind) { ev.push({ k: 'think' }); think(s, ev); plantSpawns(s); }
    return ev;
  }
  // ---- 적의 판단: 움직인 뒤 다음 공격을 예고한다 ----
  function think(s, ev = []) {
    for (const u of s.units.filter(u => u.side === 'foe' && u.hp > 0 && !u.atk)) {
      const F = FOE[u.type], f = flood(s, u, F.move), aimed = {};
      for (const o of s.units) if (o.hp > 0 && o.atk) for (const c of reachOf(s, o, o.atk.dir, o.type).cells) aimed[c.y * N + c.x] = 1;
      let best = null, bv = -1e9; const ox = u.x, oy = u.y;
      for (const k of f.stop) {
        u.x = k % N; u.y = (k / N) | 0;
        for (let d = 0; d < 4; d++) {
          let v = -f.d.get(k) * .1 + rnd(s) * 1.5 - (aimed[k] ? 4 : 0);
          for (const c of reachOf(s, u, d, u.type).cells) { const t = at(s, c.x, c.y); if (home(s, c.x, c.y)) v += aimed[c.y * N + c.x] ? 4 : 10; else if (t && t !== u) v += t.side === 'us' ? 7 : -8; }
          if (v > bv) { bv = v; best = { k, d }; }
        }
      }
      if (bv < 3) { let m = 1e9; for (const k of f.stop) { const p = { x: k % N, y: (k / N) | 0 }, v = Math.min(...s.homes.filter(h => h.hp).map(h => man(h, p))) + (aimed[k] ? 3 : 0); if (v < m) { m = v; best = { k, d: -1 }; } } }
      u.x = ox; u.y = oy; const p = pathOf(f, best.k);
      if (p.length) { ev.push({ k: 'move', id: u.id, path: p }); u.x = best.k % N; u.y = (best.k / N) | 0; }
      if (best.d >= 0) { u.atk = { dir: best.d, at: s.turn + (s.lag ? F.lead : 0) }; ev.push({ k: 'aim', id: u.id }); }
    }
  }
  const lead = (s, id) => s.lag ? SQUAD[id].lead : 0;
  const canEdit = (s, id, t) => !s.over && get(s, id).hp > 0 && t >= s.turn + lead(s, id) && t <= LAST;
  function setPlan(s, id, t, o) { if (!canEdit(s, id, t)) return false; if (!o || (!o.move && !o.act)) delete s.plan[id][t]; else s.plan[id][t] = { ...o, early: t > s.turn + lead(s, id) }; s.stats.edits++; return true; }
  const clone = s => { const l = s.log; s.log = []; const c = JSON.parse(JSON.stringify(s)); s.log = l; return c; };
  // t턴이 시작될 때의 예상 모습 (이미 보이는 것만으로)
  function look(s, t) { const c = clone(s); while (c.turn < t && !c.over) step(c, true); return c; }
  function before(s, t, id) { // 같은 턴에 먼저 움직이는 분대까지 반영
    const c = look(s, t); if (c.over || c.turn !== t) return c;
    for (const u of c.units) u.slipped = null;
    for (const k of ['A', 'B', 'C']) { if (k === id) break; const o = c.plan[k][t], u = get(c, k); if (o && u.hp > 0) runOrder(c, u, o, []); }
    return c;
  }
  function options(s, id) { // s는 그 턴 시작 시점의 (예상) 상태
    const u = get(s, id), f = flood(s, u, SQUAD[id].move); return f.stop.map(k => ({ x: k % N, y: (k / N) | 0 }));
  }
  // 한 턴의 사건을 행동한 순서대로 묶는다. 화면의 예상 목록과 재생이 같이 쓴다
  function sequence(ev) {
    const out = []; let c = null;
    const add = (t, tone) => { if (!c) return; c.out.push(t); if (tone === 'bad' || !c.tone) c.tone = tone; };
    for (const e of ev) {
      if (e.k === 'think' || e.k === 'over') break;
      if (e.k === 'order' || e.k === 'bite' || e.k === 'land') {
        c = { k: e.k, id: e.id, who: e.k === 'land' ? '적 상륙' : e.k === 'bite' ? `${tagOf(e.id)} ${FOE[e.type].name}` : tagOf(e.id), did: [], out: [], tone: '' }; out.push(c);
      } else if (!c) continue;
      else if (e.k === 'move' && e.id === c.id && !e.push && !e.dash) c.did.push('이동');
      else if (e.k === 'move' && e.dash || e.k === 'bump') { if (!c.did.includes('돌진')) c.did.push('돌진'); }
      else if (e.k === 'shell') c.did.push('포격');
      else if (e.k === 'jam') c.did.push('교란');
      else if (e.k === 'home') add(`대피소 -${e.dmg}${e.hp ? '' : ' 무너짐'}`, 'bad');
      else if (e.k === 'hurt') add(`${tagOf(e.id)} -${e.dmg}`, SQUAD[e.id] ? 'bad' : 'good');
      else if (e.k === 'slip') add(SQUAD[e.id] ? `${tagOf(e.id)} 명령 ${e.n}턴 밀림` : `${tagOf(e.id)} 공격 ${e.n}턴 밀림`, SQUAD[e.id] ? 'bad' : 'good');
      else if (e.k === 'dead') add(`${tagOf(e.id)} ${SQUAD[e.id] ? '전투 불능' : '처치'}`, SQUAD[e.id] ? 'bad' : 'good');
      else if (e.k === 'fail') add(e.t, 'bad');
    }
    for (const x of out) if (x.k === 'bite' && !x.out.length) { x.out.push('빗나감'); x.tone = 'good'; }
    return out;
  }
  const api = { tagOf, sequence, START, START0, WAVES, WAVES0, FAIR, N, LAST, LOSE, DIR, SQUAD, FOE, JAM, inb, at, home, rock, pit, free, man, get, nameOf, flood, reachOf, create, step, look, before, clone, lead, canEdit, setPlan, options };
  if (typeof module !== 'undefined') module.exports = api; else root.Game = api;
})(typeof window !== 'undefined' ? window : globalThis);
