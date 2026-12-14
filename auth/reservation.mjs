import {getClient} from './customer-client.mjs';
const el=id=>document.getElementById(id);
const form=el('reservation-form'), fields=form.querySelector('fieldset'), status=el('status');
const labels={requested:'신청 접수',confirmed:'확정',declined:'거절',cancelled:'취소'};
let client, userId=null, submitting=false;
function lock(message){userId=null;form.hidden=true;fields.disabled=true;el('history').hidden=true;el('requests').replaceChildren();el('signin').hidden=false;status.textContent=message;}
async function refresh(){
 const {data,error}=await client.auth.getUser();
 if(error||!data?.user||data.user.is_anonymous||!data.user.email_confirmed_at){lock('이메일 인증을 완료한 회원으로 로그인해 주세요.');return;}
 userId=data.user.id;form.hidden=false;fields.disabled=submitting;el('signin').hidden=true;el('history').hidden=false;
 status.textContent='희망 일정을 입력해 주세요. 실제 방문 일정은 상담 후 확정됩니다.';
 await history();
}
async function history(){
 const current=userId;if(!current)return;
 const {data,error}=await client.from('reservation_requests').select('service,preferred_date,preferred_time,status').eq('user_id',current).order('created_at',{ascending:false}).limit(20);
 if(current!==userId)return;
 el('requests').replaceChildren();
 el('history-status').textContent=error?'신청 내역을 불러오지 못했습니다.':data.length?'최근 신청 최대 20건입니다.':'아직 신청 내역이 없습니다.';
 if(!error)for(const r of data){const li=document.createElement('li');li.textContent=[r.service,r.preferred_date,r.preferred_time?.slice(0,5),labels[r.status]||'상태 확인 필요'].filter(Boolean).join(' · ');el('requests').append(li);}
}
form.addEventListener('submit',async event=>{
 event.preventDefault();if(submitting||!userId||!form.reportValidity())return;
 if(!el('name').value.trim()){status.textContent='성함을 입력해 주세요.';return;}
 submitting=true;fields.disabled=true;const current=userId;
 try{
 const {data,error}=await client.auth.getUser();if(error||data?.user?.id!==current||!data.user.email_confirmed_at)throw new Error('session');
 const request={user_id:current,service:el('service').value,customer_name:el('name').value.trim(),preferred_date:el('date').value,preferred_time:el('time').value||null,contact_method:el('contact').value,phone:el('phone').value.trim(),memo:el('memo').value.trim()||null,privacy_consent:el('privacy').checked};
 const {error:saveError}=await client.from('reservation_requests').insert(request);if(saveError)throw saveError;
 if(current!==userId)return;
 form.reset();status.textContent='예약 신청이 저장되었습니다. 상담 후 방문 일정이 확정됩니다.';await history();
 }catch{if(current===userId)status.textContent='저장 완료 여부를 확인할 수 없습니다. 신청 내역을 먼저 확인해 주세요.';}finally{submitting=false;fields.disabled=!userId;}
});
try{client=await getClient();await refresh();client.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT')lock('다시 로그인해 주세요.');else if(event==='SIGNED_IN')setTimeout(()=>refresh().catch(()=>lock('인증 상태를 확인할 수 없습니다.')),0);});}catch{lock('회원 인증 서비스에 연결하지 못했습니다.');}