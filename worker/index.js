// Boardwalk Dynamite front door: one shared password, then the static game.
// The password lives only in the Cloudflare secret SITE_PASSWORD (locally in .dev.vars, which Git ignores).
const COOKIE = '__Host-bd_pass';
const REMEMBER_SECONDS = 400 * 24 * 60 * 60; // the longest a browser will keep a cookie
// Fetched by the browser without cookies, and needed to install the app. Nothing private in them.
const OPEN = /^\/(manifest\.webmanifest|assets\/icons\/[\w-]+\.png)$/;

const tidy = value => String(value ?? '').normalize('NFKC').trim().toLowerCase();

async function passFor(password) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(tidy(password)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('boardwalk-dynamite-pass-v1'));
  return [...new Uint8Array(signature)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function same(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return difference === 0;
}

const readCookie = request => (request.headers.get('Cookie') ?? '').split(/;\s*/).find(part => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) ?? '';
const cookieFor = pass => `${COOKIE}=${pass}; Path=/; Max-Age=${REMEMBER_SECONDS}; HttpOnly; Secure; SameSite=Lax`;

function withPrivacy(response) {
  const result = new Response(response.body, response);
  result.headers.set('X-Robots-Tag', 'noindex, nofollow');
  result.headers.set('Referrer-Policy', 'same-origin');
  result.headers.set('X-Content-Type-Options', 'nosniff');
  return result;
}

function door(status, message = '') {
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#12232a"><title>Boardwalk Dynamite</title>
<link rel="icon" href="/assets/icons/favicon-32.png">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:20px;background:radial-gradient(circle at 50% 0,#274a50,#102127 70%);color:#f0e9da;font:18px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{width:min(100%,400px);padding:28px 24px;text-align:center;border:2px solid #d8a94a;border-radius:18px;background:#152d34}
img{width:88px;height:88px;border-radius:20px}h1{margin:12px 0 4px;font:700 30px/1.15 Georgia,serif}p{margin:0 0 18px}
label{display:block;margin-bottom:8px;text-align:left;font-weight:600}input,button{width:100%;min-height:54px;border-radius:12px;font:inherit}
input{padding:0 14px;border:2px solid #b0ad9e;background:#fffaf0;color:#1b2528;font-size:20px}button{margin-top:14px;border:0;background:#e8bd5c;color:#241a08;font-weight:700;cursor:pointer}
input:focus-visible,button:focus-visible{outline:3px solid #fff;outline-offset:2px}.note{color:#ffd9a0;font-weight:600}
</style></head><body><main>
<img src="/assets/icons/icon-192.png" alt="" width="88" height="88"><h1>Boardwalk Dynamite</h1>
${status === 503 ? '<p class="note">The doors are not open yet. Please try again a little later.</p>' : `<p>Welcome aboard. You only need to do this once on this device.</p>
<form method="post" action="/enter"><label for="password">Password</label>
<input id="password" name="password" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="100" required autofocus${message ? ' aria-describedby="note"' : ''}>
${message ? `<p class="note" id="note" role="alert" style="margin:12px 0 0">${message}</p>` : ''}<button type="submit">Come aboard</button></form>`}
</main></body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // The cookie only works over https. CF-Visitor is set by Cloudflare, so local testing is unaffected.
    if ((request.headers.get('CF-Visitor') ?? '').includes('"http"')) {
      url.protocol = 'https:';
      return Response.redirect(url.href, 308);
    }
    if (OPEN.test(url.pathname)) return withPrivacy(await env.ASSETS.fetch(request));
    // No password set means nobody gets in, so a forgotten secret can never expose the game.
    if (!tidy(env.SITE_PASSWORD)) return withPrivacy(door(503));
    const expected = await passFor(env.SITE_PASSWORD);

    if (url.pathname === '/enter') {
      // The service worker always lets this address through, so it also works after a password change.
      if (request.method !== 'POST') return withPrivacy(door(401)); // 401 so the old v34 worker never saves this page
      const allowed = await env.DOOR_LIMIT?.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'unknown' });
      if (allowed && !allowed.success) return withPrivacy(door(429, 'Too many tries. Wait a minute, then try again.'));
      let typed = '';
      try { typed = (await request.formData()).get('password'); } catch { /* an unreadable form is a wrong password */ }
      if (!tidy(typed) || !same(await passFor(typed), expected)) return withPrivacy(door(401, 'That is not it. Check the spelling and try again.'));
      return withPrivacy(new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': cookieFor(expected), 'Cache-Control': 'no-store' } }));
    }

    if (!same(readCookie(request), expected)) {
      const wantsPage = request.headers.get('Sec-Fetch-Mode') === 'navigate' || (request.headers.get('Accept') ?? '').includes('text/html');
      return withPrivacy(wantsPage ? door(401) : new Response('Password needed', { status: 401, headers: { 'Cache-Control': 'no-store' } }));
    }
    const response = withPrivacy(await env.ASSETS.fetch(request));
    // The update check goes out on each launch, so a device in regular use is never asked again.
    if (url.pathname === '/sw.js' || url.pathname === '/') response.headers.append('Set-Cookie', cookieFor(expected));
    return response;
  },
};
