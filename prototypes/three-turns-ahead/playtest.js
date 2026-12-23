// 플레이테스트 진행 순서와 결과 정리. 화면과 무관하다.
(function (root) {
  // 네 전장은 자동 플레이 승률이 두 방식에서 비슷하고, 너무 쉽지 않은 것으로 골랐다 (docs/playtest/run-guide.md)
  const MAPS = [65, 77, 4, 73], EXTRA = 95;
  // 배우면서 늘어나는 실력이 한쪽에만 붙지 않게, 홀수와 짝수 번호가 반대 순서로 한다
  const ODD = [true, false, false, true];
  const schedule = no => MAPS.map((seed, i) => ({ seed, lag: no % 2 ? ODD[i] : !ODD[i] }));
  const kind = lag => lag ? '예약하는 판' : '바로 하는 판';
  const QS = [
    ['tense', '긴장되는 순간이 있었나요?', ['많았다', '조금 있었다', '없었다']],
    ['slow', '조작이 답답했나요?', ['아니다', '조금', '많이']],
    ['fair', '결과가 공정했나요?', ['공정했다', '애매했다', '억울했다']],
    ['why', '결과가 왜 이렇게 됐는지 아나요?', ['설명할 수 있다', '조금 알겠다', '모르겠다']],
    ['again', '한 판 더 하고 싶나요?', ['바로 하고 싶다', '글쎄', '아니다']]
  ];
  const TEXTS = [['cause', '무엇이 이 결과를 갈랐나요?'], ['change', '다시 한다면 무엇을 바꾸겠어요?']];
  const FINAL = [['prefer', '어느 쪽이 더 재미있었나요?', ['예약하는 판', '바로 하는 판', '비슷하다']]];
  const FINAL_TEXTS = [
    ['prefer_why', '그렇게 고른 이유는?'],
    ['pitch', '친구에게 이 게임을 한두 문장으로 설명한다면?'],
    ['best', '가장 좋았던 순간은?'],
    ['worst', '가장 답답하거나 지루했던 순간은?'],
    ['unclear', '끝까지 이해가 안 된 규칙이 있나요?']
  ];
  // 지금 보여 줄 화면은 저장된 기록만으로 정해진다. 새로 고쳐도 이어서 할 수 있다
  function stage(p) {
    if (!p) return { k: 'intro' };
    if (p.quit) return { k: 'end' };
    if (p.pending) return { k: 'result' };
    const plan = schedule(p.no), n = p.games.length;
    if (n < plan.length) return { k: 'game', n: n + 1, ...plan[n] };
    if (!p.finalDone) return { k: 'final' };
    if (!p.choice) return { k: 'choice' };
    if (p.choice !== 'stop' && n === plan.length) return { k: 'game', n: n + 1, seed: EXTRA, lag: p.choice === 'lag', extra: true };
    return { k: 'end' };
  }
  const record = (s, ms) => ({ seed: s.seed, lag: s.lag, win: s.over.win, homes: s.homes.filter(h => h.hp).length, turn: s.turn, stats: { ...s.stats }, ms, ans: {} });
  const flat = v => (v || '').replace(/\s+/g, ' ').trim() || '무응답';
  function gameText(r) {
    const t = r.stats;
    return [`${kind(r.lag)}, 전장 ${r.seed}, ${r.win ? '승리' : '패배'}, 대피소 ${r.homes}/5, ${r.turn}턴, ${Math.max(1, Math.round(r.ms / 60000))}분`,
      `처치 ${t.kills}, 미룬 턴 ${t.delayed}, 적끼리 ${t.ff}, 실행한 명령 ${t.orders}, 여유 있게 예약 ${t.early}, 밀린 명령 ${t.slips}, 빗나간 명령 ${t.fails}, 계획 수정 ${t.edits}`,
      ...[...QS, ...TEXTS].map(([k, q]) => `${q} ${flat(r.ans[k])}`)].join('\n');
  }
  function report(p) {
    const out = [`세 턴 뒤 플레이테스트 2, 테스터 ${p.no}번, ${p.games.length}판 완료${p.quit ? ', 중간에 그만둠' : ''}`];
    if (p.quit && p.left) out.push(`그만둔 때: ${p.left}`);
    p.games.forEach((r, i) => out.push(`[${i + 1}번째 판] ${gameText(r)}`));
    if (p.pending) out.push(`[${p.games.length + 1}번째 판] ${gameText(p.pending)}`);
    if (p.finalDone) out.push('[전체 질문]\n' + [...FINAL, ...FINAL_TEXTS].map(([k, q]) => `${q} ${flat(p.final[k])}`).join('\n'));
    if (p.choice) out.push(`[추가 판] ${p.choice === 'stop' ? '그만하기' : kind(p.choice === 'lag') + '을 고름'}`);
    return out.join('\n\n');
  }
  const api = { MAPS, EXTRA, QS, TEXTS, FINAL, FINAL_TEXTS, schedule, kind, stage, record, gameText, report };
  if (typeof module !== 'undefined') module.exports = api; else root.Playtest = api;
})(typeof window !== 'undefined' ? window : globalThis);
