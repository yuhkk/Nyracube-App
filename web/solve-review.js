/* Derive the same review for a new solve and a previously saved reconstruction. */
(function (root) {
  'use strict';
  const core = root.SmartCubeCore;
  const metrics = root.SmartCubeMetrics;
  const practice = root.CFOPPractice;
  const cache = new WeakMap();
  let cornerCases;
  const faceNormals = { U:[0,1,0], D:[0,-1,0], R:[1,0,0], L:[-1,0,0], F:[0,0,1], B:[0,0,-1] };

  function centerColor(state, normal) {
    return state.find(sticker => normal.every((n, i) => sticker[i] === n))[6];
  }

  function pattern(state, color) {
    return state.filter(sticker => sticker[1] === 1 && sticker[6] === color)
      .map(sticker => sticker.slice(0,6).join(',')).sort().join('|');
  }

  function indexCorners() {
    const patterns = new Map();
    const group = practice.categories().find(category => category.id === 'oll_corners');
    for (const c of group.cases) {
      let state = practice.representative(c);
      for (let i = 0; i < 4; i++) {
        patterns.set(pattern(state, 'Y'), c.id);
        state = root.Cube.turn(state, 'U');
      }
    }
    return patterns;
  }

  function recognizeOLL(state, crossFace) {
    const color = centerColor(state, faceNormals[crossFace].map(n => -n));
    // Put the last-layer centre on top, including for colour-neutral solves.
    const top = [0,1,0];
    const rotation = core.orientations().find(moves => centerColor(core.apply(state,moves),top) === color);
    const aligned = core.apply(state,rotation);
    const edges = aligned.filter(s => s[4] === 1 && Math.abs(s[0]) + Math.abs(s[2]) === 1 && s[6] === color);
    if (!edges.length) return 'oll_dot';
    if (edges.length === 2) {
      const [a,b] = edges;
      return a[0] === -b[0] && a[2] === -b[2] ? 'oll_line' : 'oll_lshape';
    }
    if (edges.length !== 4) return null;
    cornerCases ||= indexCorners();
    return cornerCases.get(pattern(aligned,color)) || null;
  }

  function analyze(record) {
    if (cache.has(record)) return cache.get(record);
    let state = core.fromFacelets(record.initial);
    let ollCase = null;
    let crossTime = null;
    let pairStarts = [null,null,null,null];
    function observe(at) {
      const phase = metrics.phaseState(state,record.crossFace);
      if (crossTime === null && phase.cross) crossTime = at;
      if (crossTime === null) return false;
      pairStarts = phase.pairs.map((solved, i) => solved ? (pairStarts[i] ?? at) : null);
      if (phase.f2l && !phase.oll) ollCase = recognizeOLL(state,record.crossFace);
      return phase.f2l;
    }
    let completed = observe(0);
    for (const event of record.reconstruction) {
      if (completed) break;
      state = root.Cube.turn(state,event.move);
      completed = observe(event.atMs);
    }
    const splits = [];
    if (completed) {
      let previous = crossTime;
      for (const end of pairStarts.slice().sort((a,b) => a-b)) {
        splits.push(end-previous);
        previous = end;
      }
    }
    const result = { ollCase, splits };
    cache.set(record,result);
    return result;
  }

  root.SolveReview = { analyze, recognizeOLL };
})(typeof window !== 'undefined' ? window : globalThis);
