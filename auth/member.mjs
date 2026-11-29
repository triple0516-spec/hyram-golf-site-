import {getClient} from './client.mjs';

const form = document.querySelector('form');
const fields = form.querySelector('fieldset');
const email = document.querySelector('#email');
const password = document.querySelector('#password');
const confirmation = document.querySelector('#confirmation');
const status = document.querySelector('#status');
const logout = document.querySelector('#logout');
const signup = form.dataset.mode === 'signup';

function showSession(session) {
  form.hidden = Boolean(session);
  logout.hidden = !session;
  status.textContent = session ? '회원 계정으로 로그인했습니다.' : '이메일과 비밀번호를 입력해 주세요.';
}

try {
  const client = await getClient();
  const {data, error} = await client.auth.getSession();
  if (error) throw error;
  showSession(data.session);
  fields.disabled = false;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.disabled) return;
    if (confirmation && confirmation.value !== password.value) {
      status.textContent = '입력한 비밀번호가 서로 다릅니다.';
      confirmation.focus();
      return;
    }
    fields.disabled = true;
    status.textContent = '요청을 처리하고 있습니다.';
    try {
      const credentials = {email: email.value.trim(), password: password.value};
      const result = signup
        ? await client.auth.signUp({...credentials, options: {emailRedirectTo: new URL('../member-login.html', import.meta.url).href}})
        : await client.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      form.reset();
      showSession(result.data.session);
      if (signup && !result.data.session) {
        status.textContent = '신규 가입은 메일함에서 인증 링크를 확인해 주세요. 이미 가입하셨다면 로그인해 주세요.';
      }
    } catch (error) {
      status.textContent = error.status === 429 ? '요청이 많습니다. 잠시 후 다시 시도해 주세요.'
        : signup ? '가입 요청을 완료하지 못했습니다. 이메일과 비밀번호를 확인하고 다시 시도해 주세요.'
        : '로그인하지 못했습니다. 이메일 인증 여부와 비밀번호를 확인해 주세요.';
    } finally {
      fields.disabled = false;
    }
  });

  logout.addEventListener('click', async () => {
    logout.disabled = true;
    try {
      const {error} = await client.auth.signOut();
      if (error) throw error;
      showSession(null);
    } catch {
      status.textContent = '로그아웃을 완료하지 못했습니다. 다시 시도해 주세요.';
    } finally {
      logout.disabled = false;
    }
  });
} catch {
  status.textContent = '인증 서비스에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';
}
