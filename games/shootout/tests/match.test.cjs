const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

function startMatch(reducedMotion = false) {
  let particles=0;
  const noop = () => {};
  const ctx = new Proxy({}, { get: (_, key) =>
    key === 'createLinearGradient' ? () => ({ addColorStop: noop }) :
    key === 'ellipse' ? () => particles++ : noop
  });
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, {
      value: '2.6', classList: { add: noop, remove: noop },
      addEventListener: noop, focus: noop, querySelectorAll: () => [],
      getContext: () => ctx
    });
    return elements.get(id);
  };
  const document = { getElementById: element, querySelectorAll: () => [] };
  const window = { addEventListener: noop, matchMedia: q => ({ matches: q.includes('reduce') && reducedMotion }) };
  const source = fs.readFileSync(path.join(__dirname, '../js/game.js'), 'utf8');
  const hook = 'renderRoster();draw();';
  assert(source.includes(hook));
  vm.runInNewContext(source.replace(hook, hook + `
    window.match={
      start(){chosen=["sushi","sushi"];startBattle()},
      ticks(n){for(let i=0;i<n&&active;i++)advanceMatch(TICK)},
      fire(index){beginCharge(index);releaseCharge(index)},
      beginCharge,releaseCharge,cancelCharge,drawImpacts,
      state:()=>({players,shots,score,impacts,round,phase,phaseLeft,roundLeft,lane:lane(),pointReason})
    };
  `), { document, window, performance: { now: () => 0 }, requestAnimationFrame: () => 1 });
  const m = window.match;
  m.start();
  return { ...m, element, particles: () => particles };
}

test('automatic movement reflects and pressure shrinks both lanes symmetrically', () => {
  const m = startMatch();
  m.ticks(90);
  const x = m.state().players[0].x;
  m.ticks(1);
  assert(m.state().players[0].x > x);
  const p = m.state().players[0];
  p.x = 925;
  p.moveDir = 1;
  m.ticks(1);
  assert.equal(p.moveDir, -1);
  assert(p.x < 925);
  m.ticks(25 * 60);
  const { lane, players } = m.state();
  assert(lane[0] > 35 && lane[1] < 925);
  assert.equal(lane[0] + lane[1], 960);
  assert(players.every(p => p.x >= lane[0] && p.x <= lane[1]));
});

test('each hit awards one point, resets the next round, and ends at three', () => {
  const m = startMatch();
  for (let n=1;n<=3;n++) {
    assert.equal(m.state().round, n);
    assert.equal(m.state().players[0].energy, 100);
    assert.equal(m.state().players[0].x, n%2===1 ? 340 : 620);
    m.ticks(90+34);
    m.fire(0);
    m.ticks(45);
    assert.deepEqual(Array.from(m.state().score), [n,0]);
    assert.equal(m.state().phase, 'point');
    for (let k=0;k<75&&m.state().phase==="point";k++) m.ticks(1);
  }
  assert.equal(m.state().phase, 'done');
  assert.equal(m.element('resultTitle').textContent, '1P WIN');
});

test('simultaneous hits and timeouts award nothing; seven ties end the match', () => {
  const m = startMatch();
  m.ticks(90+34);
  m.fire(0); m.fire(1);
  m.ticks(45);
  assert.equal(m.state().pointReason, '相打ち');
  assert.deepEqual(Array.from(m.state().score), [0,0]);
  m.ticks(75 + 90 + 30*60);
  assert.equal(m.state().pointReason, '時間切れ');
  m.ticks(7*(90+30*60+75));
  assert.equal(m.state().round, 7);
  assert.equal(m.state().phase, 'done');
  assert.equal(m.element('resultTitle').textContent, 'DRAW');
});

test('the seventh-round limit uses earned points instead of calling every match a draw', () => {
  const m = startMatch();
  m.ticks(90+34);
  m.fire(1);
  m.ticks(7*(90+30*60+75));
  assert.equal(m.state().round, 7);
  assert.deepEqual(Array.from(m.state().score), [0,1]);
  assert.equal(m.element('resultTitle').textContent, '2P WIN');
});

test('charge belongs to its initiating input; players can charge independently', () => {
  const m = startMatch();
  m.ticks(90);
  assert.equal(m.beginCharge(0, 'pointer:1'), true);
  assert.equal(m.beginCharge(0, 'pointer:2'), false);
  assert.equal(m.beginCharge(1, 'pointer:3'), true);
  m.ticks(42);
  m.releaseCharge(0); // keyboard cannot release a touch charge
  m.releaseCharge(0, 'pointer:2'); // nor can a different thumb
  assert.equal(m.state().shots.length, 0);
  m.releaseCharge(0, 'pointer:1');
  assert.equal(m.state().shots.length, 1);
  assert.equal(m.state().shots[0].owner, 1);
  assert.equal(m.state().players[0].energy, 82); // level 1 sushi
  m.cancelCharge(1);
  m.releaseCharge(1, 'pointer:3');
  assert.equal(m.state().shots.length, 1);
  assert.equal(m.state().players[1].energy, 100);
});

test('a hit presents one local burst without changing scoring, including reduced motion', () => {
  for (const reduced of [false, true]) {
    const m = startMatch(reduced);
    m.ticks(90+34);
    m.fire(0);
    for (let n=0;n<60&&m.state().phase==="play";n++) m.ticks(1);
    assert.deepEqual(Array.from(m.state().score), [1,0]);
    assert.equal(m.state().impacts.length, 1);
    assert.equal(m.state().impacts[0].owner, 1);
    assert(Math.abs(m.state().impacts[0].y-m.state().players[1].y)<30);
    m.drawImpacts();
    assert.equal(m.particles(), reduced ? 0 : 8);
    m.ticks(30);
    m.drawImpacts();
    assert.equal(m.particles(), reduced ? 0 : 8); // expired
  }
});
