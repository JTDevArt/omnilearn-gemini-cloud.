import { createHash, randomBytes } from 'node:crypto';
import { boundedFetch, integrationError } from './external-http.js';

const callbackPath = '/api/account/google/callback';
const accountPage = '/dashboard?view=account';
const stateCookie = '__Host-omni_google';
const cookieOptions = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' };
const opaque = /^[A-Za-z0-9_-]{43}$/;
const newOpaque = () => randomBytes(32).toString('base64url');

export function stagingRevision(value = process.env.OMNILEARN_STAGING_REVISION) {
  if (!value) return null;
  if (!/^[a-f0-9]{40}$/.test(value)) throw new Error('OMNILEARN_STAGING_REVISION tidak valid.');
  return value;
}

export function googleOAuthConfig({
  origin = process.env.GOOGLE_OAUTH_ORIGIN,
  clientId = process.env.GOOGLE_OAUTH_CLIENT_ID,
  clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET,
  revision = process.env.OMNILEARN_STAGING_REVISION,
  vercel = ['1', 'true'].includes(process.env.VERCEL) ? {
    environment: process.env.VERCEL_ENV,
    branchHost: process.env.VERCEL_BRANCH_URL,
    deploymentHost: process.env.VERCEL_URL,
  } : null,
} = {}) {
  if (!origin && !clientId && !clientSecret) return null;
  const originPattern = vercel
    ? /^https:\/\/([a-z0-9-]+\.vercel\.app)$/
    : /^https:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)*\.run\.app)$/;
  const host = originPattern.exec(origin || '')?.[1];
  if (!host || !clientSecret?.trim() ||
      !/^[\w.-]+\.apps\.googleusercontent\.com$/.test(clientId || '') ||
      (vercel ? !['preview', 'production'].includes(vercel.environment) : !stagingRevision(revision))) {
    throw new Error('Konfigurasi Google OAuth tidak lengkap atau tidak valid.');
  }
  if (vercel?.environment === 'preview' && ![vercel.branchHost, vercel.deploymentHost].includes(host)) return null;
  return { origin, host, clientId, clientSecret, callback: origin + callbackPath };
}

export function googleOAuthEnabledOnHost(config, request) {
  return Boolean(config && request.hostname === config.host);
}

export function installGoogleOAuth(app, { config, accounts, limiter, cookies, setTokens, fetcher = fetch }) {
  if (!config) return;
  accounts.requireConfig();

  app.post('/api/account/google/start', limiter, (req, res, next) => {
    if (!googleOAuthEnabledOnHost(config, req) || req.get('origin') !== config.origin)
      return next(integrationError('Buka alamat OmniLearn yang terdaftar untuk masuk dengan Google.', 'GOOGLE_ORIGIN_MISMATCH', 403));
    const state = newOpaque();
    const verifier = newOpaque();
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.callback,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
      prompt: 'select_account',
    }).toString();
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    res.cookie(stateCookie, state + '.' + verifier, { ...cookieOptions, maxAge: 600000 });
    res.json({ authorizationUrl: url.href });
  });

  app.get(callbackPath, limiter, async (req, res, next) => {
    if (!googleOAuthEnabledOnHost(config, req))
      return next(integrationError('Alamat callback Google tidak cocok.', 'GOOGLE_ORIGIN_MISMATCH', 403));
    const outcome = (result) => res.redirect(303, accountPage + '&google=' + result);
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    const [state, verifier] = (cookies(req)[stateCookie] || '').split('.');
    if (!opaque.test(state) || !opaque.test(verifier) || req.query.state !== state)
      return outcome('failed');
    res.clearCookie(stateCookie, cookieOptions);
    if (req.query.error === 'access_denied') return outcome('cancelled');
    const code = req.query.code;
    if (req.query.error || typeof code !== 'string' || !code || code.length > 2048)
      return outcome('failed');

    try {
      const response = await boundedFetch('https://oauth2.googleapis.com/token', {
        fetcher, signal: req.aiSignal, method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: config.clientId,
          client_secret: config.clientSecret,
          code,
          code_verifier: verifier,
          grant_type: 'authorization_code',
          redirect_uri: config.callback,
        }).toString(),
      });
      if (!response.ok) return outcome('failed');
      const { id_token: googleToken } = response.json();
      if (typeof googleToken !== 'string' || !googleToken || googleToken.length > 10000)
        return outcome('failed');
      const tokens = await accounts.identity('signInWithIdp', {
        requestUri: config.callback,
        postBody: new URLSearchParams({ id_token: googleToken, providerId: 'google.com' }).toString(),
        returnSecureToken: true,
      }, req.aiSignal);
      if ([tokens.idToken, tokens.refreshToken].some(token => typeof token !== 'string' || !token || token.length > 10000))
        return outcome('failed');
      if (!(await accounts.verify(tokens.idToken, req.aiSignal)).emailVerified)
        return outcome('failed');
      setTokens(req, res, tokens);
      return res.redirect(303, accountPage);
    } catch {
      return outcome('failed');
    }
  });
}
