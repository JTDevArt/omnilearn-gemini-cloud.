import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import express from 'express';
import { installAccountRoutes } from '../lib/account-routes.js';
import { FirebaseAccounts } from '../lib/cloud-account.js';
import { googleOAuthConfig, stagingRevision } from '../lib/google-oauth.js';

const origin = 'https://omnilearn-staging-123.asia-southeast2.run.app';
const revision = 'a'.repeat(40);
const clientId = 'stage-test.apps.googleusercontent.com';
const options = { origin, revision, clientId, clientSecret: 'fixture-secret' };
const config = googleOAuthConfig(options);
const callbackPath = '/api/account/google/callback';

test('Google is disabled without credentials and fails closed outside configured hosting', () => {
  assert.equal(googleOAuthConfig({ origin: '', clientId: '', clientSecret: '', revision: '' }), null);
  assert.equal(stagingRevision(revision), revision);
  assert.throws(() => stagingRevision('main'));
  for (const change of [
    { revision: '' }, { clientSecret: '' }, { clientId: '' },
    { origin: 'http://omnilearn-staging.run.app' },
    { origin: 'https://omnilearnid.ai.studio' },
    { origin: origin + '/' },
  ]) assert.throws(() => googleOAuthConfig({ ...options, ...change }));
});

test('Vercel uses the configured HTTPS origin and limits previews to the selected branch or deployment', () => {
  const previewHost = 'omnilearn-git-feature-team.vercel.app';
  const vercel = { environment: 'preview', branchHost: previewHost, deploymentHost: 'omnilearn-build-team.vercel.app' };
  const settings = { ...options, vercel, revision: '', origin: 'https://' + previewHost };
  assert.equal(googleOAuthConfig(settings).callback, settings.origin + callbackPath);
  assert.equal(googleOAuthConfig({ ...settings, origin: 'https://' + vercel.deploymentHost }).host, vercel.deploymentHost);
  assert.equal(googleOAuthConfig({ ...settings, vercel: { ...vercel, branchHost: 'other-branch.vercel.app' } }), null);
  for (const badOrigin of [settings.origin + '/', settings.origin + ':443', 'https://vercel.app', 'https://user@' + previewHost]) {
    assert.throws(() => googleOAuthConfig({ ...settings, origin: badOrigin }));
  }
  assert.equal(googleOAuthConfig({
    ...settings, vercel: { environment: 'production' }, origin: 'https://omnilearntech.vercel.app',
  }).callback, 'https://omnilearntech.vercel.app' + callbackPath);
});

test('Google OAuth binds the callback, verifies Firebase identity and uses existing session lifecycle', async t => {
  let tokenRequests = 0;
  let idpRequests = 0;
  let tokenForm;
  let idpBody;
  let providerOK = true;
  let emailVerified = true;
  const accounts = new FirebaseAccounts({
    projectId: 'test-staging', apiKey: 'fixture-key',
    fetcher: async (url, request) => {
      const endpoint = new URL(url);
      assert.equal(endpoint.hostname, 'identitytoolkit.googleapis.com');
      const data = JSON.parse(request.body);
      if (endpoint.pathname.endsWith(':signInWithIdp')) {
        idpRequests++;
        idpBody = data;
        return Response.json({ idToken: 'firebase-fixture', refreshToken: 'refresh-fixture' });
      }
      assert.ok(endpoint.pathname.endsWith(':lookup'));
      assert.equal(data.idToken, 'firebase-fixture');
      return Response.json({ users: [{ localId: 'stage-user', email: 'stage-user@example.test', emailVerified }] });
    },
  });
  const app = express();
  app.set('trust proxy', 1);
  installAccountRoutes(app, {
    accounts, google: config,
    googleFetcher: async (url, request) => {
      assert.equal(url, 'https://oauth2.googleapis.com/token');
      tokenRequests++;
      tokenForm = new URLSearchParams(request.body);
      return providerOK ? Response.json({ id_token: 'google-fixture' }) : Response.json({}, { status: 400 });
    },
  });
  app.use((error, _req, res, _next) => res.status(error.status || 500).json({ code: error.code }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const request = (path, params = {}) => fetch(base + path, {
    ...params, redirect: 'manual', headers: { 'x-forwarded-proto': 'https', 'x-forwarded-host': new URL(origin).host, ...params.headers },
  });
  const start = async () => {
    const response = await request('/api/account/google/start', { method: 'POST', headers: { origin } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const cookie = response.headers.getSetCookie()[0];
    assert.match(cookie, /^__Host-omni_google=.+; Max-Age=600; Path=\//);
    assert.match(cookie, /HttpOnly; Secure; SameSite=Lax/);
    const url = new URL((await response.json()).authorizationUrl);
    assert.equal(url.origin, 'https://accounts.google.com');
    assert.equal(url.searchParams.get('client_id'), clientId);
    assert.equal(url.searchParams.get('redirect_uri'), origin + callbackPath);
    assert.equal(url.searchParams.get('scope'), 'openid email profile');
    assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
    return { cookie: cookie.split(';')[0], state: url.searchParams.get('state'), challenge: url.searchParams.get('code_challenge') };
  };
  const callback = ({ cookie, state }, extra = 'code=fixture-code') =>
    request(callbackPath + '?state=' + state + '&' + extra, { headers: { cookie } });
  const assertOutcome = (response, result) => {
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('location'), '/dashboard?view=account&google=' + result);
    assert.ok(response.headers.getSetCookie().every(value => value.startsWith('__Host-omni_google=')));
  };

  assert.equal((await (await request('/api/account/status')).json()).googleSignIn, true);
  const crossOrigin = await request('/api/account/google/start', {
    method: 'POST', headers: { origin: 'https://example.test' },
  });
  assert.equal(crossOrigin.status, 403);
  assert.deepEqual(crossOrigin.headers.getSetCookie(), []);
  const otherHost = { 'x-forwarded-host': 'other-preview.vercel.app' };
  assert.equal((await (await request('/api/account/status', { headers: otherHost })).json()).googleSignIn, undefined);
  assert.equal((await request('/api/account/google/start', { method: 'POST', headers: { origin, ...otherHost } })).status, 403);
  assert.equal((await request(callbackPath, { headers: otherHost })).status, 403);
  const first = await start();
  assertOutcome(await callback({ ...first, state: 'unrelated' }), 'failed');
  assertOutcome(await callback(first, 'error=access_denied'), 'cancelled');
  assert.equal(tokenRequests, 0);
  providerOK = false;
  assertOutcome(await callback(await start()), 'failed');
  assert.equal(idpRequests, 0);
  providerOK = true;
  emailVerified = false;
  assertOutcome(await callback(await start()), 'failed');
  emailVerified = true;
  const flow = await start();
  const loggedIn = await callback(flow);
  assert.equal(loggedIn.status, 303);
  assert.equal(loggedIn.headers.get('location'), '/dashboard?view=account');
  assert.equal(loggedIn.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(tokenForm.get('code'), 'fixture-code');
  assert.equal(tokenForm.get('client_secret'), 'fixture-secret');
  assert.equal(tokenForm.get('redirect_uri'), origin + callbackPath);
  assert.equal(createHash('sha256').update(tokenForm.get('code_verifier')).digest('base64url'), flow.challenge);
  assert.deepEqual(idpBody, {
    requestUri: origin + callbackPath,
    postBody: 'id_token=google-fixture&providerId=google.com',
    returnSecureToken: true,
  });
  const session = loggedIn.headers.getSetCookie().filter(value => /^omni_(id|refresh)=/.test(value));
  assert.equal(session.length, 2);
  assert.ok(session.every(value => /HttpOnly; Secure; SameSite=Strict/.test(value)));
  assert.doesNotMatch(await loggedIn.text(), /google-fixture|firebase-fixture|refresh-fixture/);
  const cookie = session.map(value => value.split(';')[0]).join('; ');
  assert.equal((await (await request('/api/account/me', { headers: { cookie } })).json()).user.uid, 'stage-user');
  const loggedOut = await request('/api/account/logout', { method: 'POST', headers: { cookie } });
  assert.equal(loggedOut.headers.getSetCookie().length, 2);
  assert.equal((await request('/api/account/me')).status, 401);
});
