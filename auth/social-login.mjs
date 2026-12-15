import {getClient} from './client.mjs';
import {socialProviders} from './social-config.mjs';
const section = document.getElementById('social-auth');
const status = document.getElementById('social-status');
const buttons = [...section.querySelectorAll('button[data-provider]')];
const providers = Object.freeze({kakao:'kakao',google:'google',naver:'custom:naver'});
let pending = false;
let signedIn = false;
function update() {
  section.hidden = signedIn;
  for (const button of buttons) button.disabled = pending || !socialProviders[button.dataset.provider] || signedIn;
}
try {
  const client = await getClient();
  const result = await client.auth.getSession();
  if (result.error) throw result.error;
  signedIn = Boolean(result.data.session);
  update();
  client.auth.onAuthStateChange((event,session) => { signedIn = Boolean(session); update(); });
  status.textContent = Object.values(socialProviders).some(Boolean) ? '연결된 계정으로 계속할 수 있습니다.' : '간편로그인은 제공사 연동 및 보안 검증 후 이용할 수 있습니다.';
  for (const button of buttons) button.addEventListener('click', async () => {
    const name = button.dataset.provider;
    if (pending || signedIn || !Object.hasOwn(providers,name) || !socialProviders[name]) return;
    pending = true;
    update();
    status.textContent = '인증 서비스로 연결 중입니다.';
    try {
      const redirectTo = new URL('../member-login.html',import.meta.url).href;
      const options = {redirectTo,skipBrowserRedirect:true};
      const {data,error} = await client.auth.signInWithOAuth({provider:providers[name],options});
      if (error || !data?.url) throw error || new Error('Missing authorize URL');
      const target = new URL(data.url);
      const expected = new URL((await import('./site-config.mjs')).supabaseUrl);
      if (target.origin !== expected.origin || target.pathname !== '/auth/v1/authorize') throw new Error('Unexpected authorize URL');
      window.location.assign(target.href);
    } catch {
      status.textContent = '간편로그인 연결에 실패했습니다. 이메일 로그인을 이용해 주세요.';
      pending = false;
      update();
    }
  });
} catch {
  status.textContent = '인증 서비스에 연결하지 못했습니다. 간편로그인은 이용할 수 없습니다.';
}
