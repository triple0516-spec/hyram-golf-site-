import {getClient} from './customer-client.mjs';
import {socialEnabled} from './social-config.mjs';

const form=document.querySelector('form'), fields=form.querySelector('fieldset');
const email=document.querySelector('#email'), password=document.querySelector('#password');
const confirmation=document.querySelector('#confirmation'), status=document.querySelector('#status');
const logout=document.querySelector('#logout'), signup=form.dataset.mode==='signup';
const social=document.querySelector('#social-login'), reservation=document.querySelector('#member-reservation-link');
const buttons=[...social.querySelectorAll('[data-provider]')];
const redirectTo=new URL('../member-login.html',import.meta.url).href;
let client, busy=false, signedIn=false;
function lockControls(){
 fields.disabled=busy||signedIn;
 for(const b of buttons)b.disabled=busy||signedIn||socialEnabled[b.dataset.provider]!==true;
}
function showUser(user){
 signedIn=Boolean(user&&!user.is_anonymous);form.hidden=signedIn;
 logout.hidden=!signedIn;social.hidden=signedIn;
 reservation.hidden=!(signedIn&&user.email_confirmed_at);
 status.textContent=signedIn?(user.email_confirmed_at?'회원 계정으로 로그인했습니다.':'예약 서비스를 이용하려면 이메일 인증을 완료해 주세요.'):'이메일과 비밀번호를 입력해 주세요.';
 lockControls();
}
async function verifiedUser(session){
 if(!session)return null;
 const {data,error}=await client.auth.getUser();if(error)throw error;return data.user;
}
try{
 client=await getClient();
 const {data,error}=await client.auth.getSession();if(error)throw error;
 showUser(await verifiedUser(data.session));
 for(const button of buttons){
  button.addEventListener('click',async()=>{
   const provider=button.dataset.provider;
   if(busy||signedIn||socialEnabled[provider]!==true)return;
   busy=true;lockControls();status.textContent='인증 서비스로 이동합니다.';
   try{
    const {error}=await client.auth.signInWithOAuth({provider,options:{redirectTo}});
    if(error)throw error;
   }catch{status.textContent='간편 로그인을 시작하지 못했습니다. 이메일 로그인 또는 잠시 후 다시 시도해 주세요.';busy=false;lockControls();}
  });
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy||signedIn)return;
  if(confirmation&&confirmation.value!==password.value){status.textContent='입력한 비밀번호가 서로 다릅니다.';confirmation.focus();return;}
  busy=true;lockControls();status.textContent='요청을 처리하고 있습니다.';
  try{
   const credentials={email:email.value.trim(),password:password.value};
   const result=signup?await client.auth.signUp({...credentials,options:{emailRedirectTo:redirectTo}}):await client.auth.signInWithPassword(credentials);
   if(result.error)throw result.error;
   form.reset();showUser(await verifiedUser(result.data.session));
   if(signup&&!result.data.session)status.textContent='신규 가입은 가입을 시작한 브라우저에서 이메일 인증 링크를 열어 주세요. 이미 가입하셨다면 로그인해 주세요.';
  }catch(error){status.textContent=error.status===429?'요청이 많습니다. 잠시 후 다시 시도해 주세요.':signup?'가입 요청을 완료하지 못했습니다. 이메일과 비밀번호를 확인해 주세요.':'로그인하지 못했습니다. 이메일 인증 여부와 비밀번호를 확인해 주세요.';}
  finally{busy=false;lockControls();}
 });
 logout.addEventListener('click',async()=>{
  logout.disabled=true;try{const {error}=await client.auth.signOut();if(error)throw error;showUser(null);}catch{status.textContent='로그아웃을 완료하지 못했습니다.';}finally{logout.disabled=false;}
 });
 client.auth.onAuthStateChange((event,session)=>{
  if(event==='SIGNED_OUT')showUser(null);
  else if(event==='SIGNED_IN'||event==='USER_UPDATED')setTimeout(()=>verifiedUser(session).then(showUser).catch(()=>{showUser(null);status.textContent='회원 인증 상태를 확인할 수 없습니다.';}),0);
 });
}catch{fields.disabled=true;buttons.forEach(b=>b.disabled=true);status.textContent='인증 서비스에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';}
