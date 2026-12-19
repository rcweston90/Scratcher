'use strict';
// Sync status and the computers list that the panel shows.
const test = require('node:test');
const assert = require('node:assert/strict');
const Sync = require('../sync.js');
const { computer, cloud } = require('./fake-storage.js');

const { K, reconcile, describeStatus, newRev } = Sync;
const quiet = { warn() {} };
const api = (c) => ({ local: c.local, sync: c.sync });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const status = async (c) => (await c.local.get(K.status))[K.status];

async function edit(c, id, text) {
  const cur = (await c.local.get(K.pad(id)))[K.pad(id)] ?? { id, name: '' };
  await c.local.set({ [K.pad(id)]: { ...cur, id, text, rev: newRev(), at: Date.now() } });
}

function engineFor(c, platform) {
  const engine = Sync.createEngine(api(c), { log: quiet, platform });
  c.local.onChanged((ch, area) => engine.onChanged(ch, area));
  c.sync.onChanged((ch, area, remote) => { if (remote) engine.onChanged(ch, area); });
  return engine;
}

test('each computer lists itself and the others it has seen', async () => {
  const a = computer('a'), b = computer('b');
  cloud(a, b);
  await a.local.set({ text: 'from a' });
  const ea = engineFor(a, 'macOS');
  const eb = engineFor(b, 'Windows');
  await ea.run();
  await eb.run();
  await wait(5);
  await ea.run();

  const sa = await status(a);
  const sb = await status(b);
  assert.equal(sa.state, 'ok');
  assert.equal(sa.devices.length, 2);
  assert.deepEqual(sa.devices.map((d) => [d.me, d.p]), [[true, 'macOS'], [false, 'Windows']]);
  assert.deepEqual(sb.devices.map((d) => [d.me, d.p]), [[true, 'Windows'], [false, 'macOS']]);
  assert.equal(describeStatus(sa).kind, 'ok');
  assert.equal(describeStatus(sa).others, 1);
  // b took a's pad, so b knows a change arrived from another computer.
  assert.ok(sb.received > 0);
  // The device id stays put across engine restarts.
  const id = (await a.local.get(K.device))[K.device].id;
  await engineFor(a, 'macOS').run();
  assert.equal((await a.local.get(K.device))[K.device].id, id);
  assert.equal(Object.keys(a.sync.data).filter((k) => k.startsWith('dv:')).length, 2);
});

test('a lone computer says no other computer has synced yet', async () => {
  const a = computer('a');
  await a.local.set({ text: 'hi' });
  const e = engineFor(a, 'macOS');
  await e.run();
  const d = describeStatus(await status(a));
  assert.equal(d.kind, 'alone');
  assert.equal(d.label, 'Synced');
});

test('heartbeats are rare, and long-gone computers are dropped', async () => {
  const a = computer('a');
  await a.local.set({ text: 'hi' });
  const device = { id: 'aaaaaaaabbbbbbbb', p: 'macOS' };
  const t0 = Date.now();
  await a.sync.set({ 'dv:oldoldoldoldold1': { t: t0 - Sync.DEVICE_DROP_MS - 1000, p: 'Linux' }, 'dv:recentrecent001': { t: t0 - 3600e3, p: 'Windows' } });
  await reconcile(api(a), { now: t0, device });
  assert.ok(!('dv:oldoldoldoldold1' in a.sync.data), 'old computer dropped');
  assert.ok('dv:recentrecent001' in a.sync.data, 'recent computer kept');
  assert.equal(a.sync.data[`dv:${device.id}`].t, t0);

  const writes = a.sync.writes;
  await reconcile(api(a), { now: t0 + 60e3, device });
  await reconcile(api(a), { now: t0 + Sync.HEARTBEAT_MS - 1, device });
  assert.equal(a.sync.writes, writes, 'no heartbeat inside six hours');
  await reconcile(api(a), { now: t0 + Sync.HEARTBEAT_MS + 1, device });
  assert.equal(a.sync.data[`dv:${device.id}`].t, t0 + Sync.HEARTBEAT_MS + 1);
});

test('typing shows Syncing, then Synced once it has gone out', async () => {
  const a = computer('a');
  await a.local.set({ text: '' });
  const e = engineFor(a, 'macOS');
  await e.run();
  const first = (await status(a)).at;
  await wait(5);
  await edit(a, 'legacy', 'new words');
  await wait(5);
  assert.equal((await status(a)).state, 'pending');
  assert.equal(describeStatus(await status(a)).label, 'Syncing…');
  await wait(2300);
  const s = await status(a);
  assert.equal(s.state, 'ok');
  assert.ok(s.at > first);
});

test('Chrome write limits show as paused with a time, then recover', async () => {
  const a = computer('a');
  await a.local.set({ text: 'x' });
  const realSet = a.sync.set;
  a.sync.set = async () => { throw new Error('This request exceeds the MAX_WRITE_OPERATIONS_PER_MINUTE quota.'); };
  const e = engineFor(a, 'macOS');
  await e.run();
  const s = await status(a);
  assert.equal(s.state, 'paused');
  assert.ok(s.retryAt > Date.now() + 50e3);
  const d = describeStatus(s);
  assert.equal(d.kind, 'paused');
  assert.equal(d.label, 'Sync paused');
  a.sync.set = realSet;
  await e.run();
  assert.equal((await status(a)).state, 'ok');
});

test('a full sync store reads as Not syncing with the reason', () => {
  const c = Sync.classifyError('QUOTA_BYTES quota exceeded');
  assert.equal(c.state, 'error');
  const d = describeStatus({ state: 'error', error: c.error });
  assert.equal(d.label, 'Not syncing');
  assert.match(d.error, /full/);
});

test('no sync storage reads as Sync off', async () => {
  const a = computer('a');
  const e = Sync.createEngine({ local: a.local, sync: undefined }, { log: quiet });
  await e.run();
  assert.equal(describeStatus(await status(a)).label, 'Sync off');
});

test('a pad too big to sync overrides Synced for that pad', () => {
  const st = { state: 'ok', devices: [{ id: 'a', t: Date.now(), me: true }, { id: 'b', t: Date.now(), me: false }] };
  assert.equal(describeStatus(st, { big: true }).kind, 'big');
  assert.equal(describeStatus(st, { remoteBig: true }).kind, 'remote');
  assert.equal(describeStatus(st, {}).kind, 'ok');
  // A computer not seen for over 30 days no longer counts.
  const stale = { ...st, devices: [st.devices[0], { id: 'b', t: Date.now() - Sync.DEVICE_ACTIVE_MS - 1, me: false }] };
  assert.equal(describeStatus(stale).kind, 'alone');
});

test('device items never push pads over the sync quota', async () => {
  const a = computer('a');
  await a.local.set({ text: 'y'.repeat(60000) });
  const many = {};
  for (let i = 0; i < 20; i++) many[`dv:device${String(i).padStart(10, '0')}`] = { t: Date.now(), p: 'Windows' };
  await a.sync.set(many);
  await reconcile(api(a), { device: { id: 'zzzzzzzzzzzzzzzz', p: 'macOS' } });
  assert.ok(a.sync.bytes() <= Sync.QUOTA_BYTES);
});
