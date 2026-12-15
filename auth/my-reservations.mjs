import {getClient} from './client.mjs';
const status = document.getElementById('status');
const list = document.getElementById('requests');
const refresh = document.getElementById('refresh');
const labels = Object.freeze({requested:'접수 완료 · 일정 확인 중',confirmed:'예약 확정',declined:'예약 불가',cancelled:'취소'});
let generation = 0;
let activeUserId = null;
function clear(message) {
  list.replaceChildren();
  list.hidden = true;
  refresh.hidden = true;
  status.textContent = message;
}
function render(rows) {
  list.replaceChildren();
  for (const row of rows) {
    const card = document.createElement('article');
    const title = document.createElement('h3');
    title.textContent = row.service;
    const schedule = document.createElement('p');
    schedule.textContent = row.preferred_date + (row.preferred_time ? ' ' + row.preferred_time.slice(0,5) : '');
    const state = document.createElement('p');
    state.textContent = labels[row.status] || '상태 확인 필요';
    const id = document.createElement('p');
    id.textContent = '접수번호: ' + row.id;
    id.style.overflowWrap = 'anywhere';
    card.append(title,schedule,state,id);
    list.append(card);
  }
  list.hidden = rows.length === 0;
  status.textContent = rows.length ? '최근 예약 내역 ' + rows.length + '건입니다.' : '아직 예약 신청 내역이 없습니다.';
  refresh.hidden = false;
}
try {
  const client = await getClient();
  async function load() {
    const request = ++generation;
    clear('예약 내역 확인 중입니다.');
    try {
      const {data,error} = await client.auth.getUser();
      if (request !== generation) return;
      if (error || !data?.user || data.user.is_anonymous || !data.user.email_confirmed_at) {
        activeUserId = null;
        clear('이메일 인증을 완료한 회원으로 로그인해 주세요.');
        return;
      }
      activeUserId = data.user.id;
      const result = await client.from('reservation_requests')
        .select('id,service,preferred_date,preferred_time,status,created_at')
        .eq('user_id',activeUserId)
        .order('created_at',{ascending:false}).limit(50);
      if (request !== generation) return;
      if (result.error) throw result.error;
      render(result.data || []);
    } catch {
      if (request === generation) {
        clear('예약 내역을 조회하지 못했습니다. 다시 시도해 주세요.');
        refresh.hidden = false;
      }
    }
  }
  client.auth.onAuthStateChange((event,session) => {
    if (event === 'SIGNED_OUT' || (activeUserId && session?.user?.id !== activeUserId)) {
      generation++;
      activeUserId = null;
      clear('로그인이 변경되었습니다. 다시 로그인해 주세요.');
    }
  });
  refresh.addEventListener('click',load);
  window.addEventListener('pagehide',()=>{generation++;clear('회원 인증 확인 중입니다.');});
  window.addEventListener('pageshow',event=>{if(event.persisted)load();});
  await load();
} catch {
  clear('인증 서비스에 연결하지 못했습니다.');
}
