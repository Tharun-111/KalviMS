const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { once } = require('node:events');
const { app } = require('../server');
const User = require('../models/User');

test('public signup creates a student and keeps password out of the response', async (t) => {
  process.env.JWT_SECRET = 'synthetic-test-key-for-kalvims-only-0001';
  t.mock.method(User, 'findOne', async () => null);
  let account;
  t.mock.method(User, 'create', async (data) => {
    account = data;
    return { ...data, _id: 'synthetic-user-1' };
  });
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Example Student', email: 'student@example.invalid', password: 'synthetic-test-password' }),
  });
  assert.equal(response.status, 201);
  assert.equal(account.role, 'student');
  const data = await response.json();
  assert.equal(data.role, 'student');
  assert.equal(data.password, undefined);
});

test('health route reports unavailable while MongoDB is disconnected', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const response = await fetch(`http://127.0.0.1:${server.address().port}/health`);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { status: 'unavailable' });
});

test('production startup exits nonzero when required configuration is absent', () => {
  const env = { ...process.env, NODE_ENV: 'production', MONGO_URI: '', JWT_SECRET: '', CLIENT_URL: '' };
  const cwd = path.resolve(__dirname, '..');
  const child = spawnSync(process.execPath, ['server.js'], { cwd, env, encoding: 'utf8', timeout: 5000 });
  assert.equal(child.status, 1);
  assert.match(child.stderr, /Missing required configuration: MONGO_URI, JWT_SECRET, CLIENT_URL/);
});
