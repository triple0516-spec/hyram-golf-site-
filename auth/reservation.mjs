import {getClient} from './client.mjs';
const form = document.querySelector('#reservation');
const fields = form.querySelector('fieldset');
const status = document.querySelector('#status');
const el = id => document.getElementById(id);
const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
el('preferred_date').min = today();
let busy = false;
let completed = false;
try {
  const client = await getClient();
  const {data: initial, error: initialError} = await client.auth.getUser();
  if (initialError || !initial?.user || initial.user.is_anonymous) {
    status.textContent = '이메일 인증을 완료한 회원으로 로그인해 주세요.';
  } else {
    fields.disabled = false;
    status.textContent = '희망 일정을 입력해 주세요.';
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy || completed || !form.reportValidity()) return;
      if (el('preferred_date').value < today()) {
        status.textContent = '오늘 이후의 날짜를 선택해 주세요.';
        return;
      }
      if (!el('customer_name').value.trim()) {
        status.textContent = '성함을 입력해 주세요.';
        return;
      }
      busy = true;
      fields.disabled = true;
      status.textContent = '예약 신청을 처리하고 있습니다.';
      try {
        const {data, error} = await client.auth.getUser();
        if (error || !data?.user || data.user.is_anonymous) {
          status.textContent = '로그인이 만료되었습니다. 다시 로그인해 주세요.';
          return;
        }
        const payload = {
          user_id: data.user.id,
          service: el('service').value,
          customer_name: el('customer_name').value.trim(),
          preferred_date: el('preferred_date').value,
          preferred_time: el('preferred_time').value || null,
          contact_method: el('contact_method').value,
          phone: el('phone').value,
          memo: el('memo').value.trim() || null,
          privacy_consent: el('privacy_consent').checked
        };
        const result = await client.from('reservation_requests').insert(payload).select('id,status').single();
        if (result.error || !result.data?.id || result.data.status !== 'requested') {
          status.textContent = '접수 결과를 확인하지 못했습니다. 중복 신청을 피하기 위해 담당자에게 확인해 주세요.';
          completed = true;
          return;
        }
        completed = true;
        form.reset();
        status.textContent = '예약 신청이 접수되었습니다. 담당자의 확인을 기다려 주세요. 접수번호: ' + result.data.id;
      } catch {
        completed = true;
        status.textContent = '접수 결과를 확인하지 못했습니다. 중복 신청을 피하기 위해 담당자에게 확인해 주세요.';
      } finally {
        busy = false;
        fields.disabled = completed;
      }
    });
  }
} catch {
  status.textContent = '인증 서비스에 연결할 수 없습니다. 기존 상담을 이용해 주세요.';
}
