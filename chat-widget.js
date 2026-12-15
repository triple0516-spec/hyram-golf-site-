
(function(){
'use strict';
if(document.getElementById('hyram-concierge-root'))return;
var endpoint=null; // Local consultation only; no unverified external message transfer.
var root=document.createElement('div');
root.id='hyram-concierge-root';
root.appendChild(document.createRange().createContextualFragment('<button type="button" class="hc-launcher" id="hc-launcher" aria-label="HYRAM 상담 도우미 열기" aria-expanded="false" aria-controls="hc-widget"><span class="hc-spark" aria-hidden="true">✦</span>HYRAM 상담하기</button>'
+'<section id="hc-widget" class="hc-widget" role="region" aria-label="HYRAM 상담 도우미" hidden>'
+'<header class="hc-top"><span class="hc-avatar" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="12" width="32" height="26" rx="10" fill="#7B78CD"/><rect x="12" y="16" width="24" height="16" rx="7" fill="#F5F4FF"/><circle cx="19" cy="24" r="2.7" fill="#5958B0"/><circle cx="29" cy="24" r="2.7" fill="#5958B0"/><path d="M20 30 Q24 33 28 30" stroke="#5958B0" stroke-width="2" stroke-linecap="round"/><path d="M24 12V7" stroke="#6563A9" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="6" r="3" fill="#BEADEE"/></svg></span>'
+'<div class="hc-heading"><strong>HYRAM 상담 도우미 <span class="hc-mode" id="hc-mode">지식 안내</span></strong><small><span class="hc-dot"></span><span id="hc-mode-text">상담 도우미 · 간단한 질문에 답변해요</span></small></div>'
+'<button id="hc-close" class="hc-close" type="button" aria-label="상담창 닫기">×</button></header>'
+'<div class="hc-chat-scroll" id="hc-chat-scroll" role="log" aria-live="polite" aria-relevant="additions">'
+'<div class="hc-message hc-bot">안녕하세요. 하이람골프 상담 도우미입니다.<br>레슨, 피팅, 클럽 선택, 중고 거래, 부킹을 대화로 안내해 드립니다. 아래에서 선택하거나 자유롭게 질문해 주세요.</div>'
+'<div class="hc-quick" id="hc-quick">'
+'<button type="button" data-topic="club">클럽 추천받기</button><button type="button" data-topic="fitting">피팅 상담하기</button><button type="button" data-topic="lesson">레슨 예약하기</button>'
+'<button type="button" data-topic="used">중고클럽 문의</button><button type="button" data-topic="booking">골프장 부킹</button><button type="button" data-topic="member">회원 혜택</button><button type="button" data-topic="faq">자주 묻는 질문</button></div>'
+'<p class="hc-info" id="hc-chat-info">공식 안내와 단계별 질문을 바탕으로 상담합니다. 대화 내용은 이 페이지에서만 유지되며 자동 접수·결제·실시간 재고 조회는 하지 않습니다.</p></div>'
+'<form id="hc-form" class="hc-composer"><input id="hc-input" name="question" type="text" maxlength="500" autocomplete="off" aria-label="상담 질문" placeholder="궁금한 내용을 입력해 주세요"><button class="hc-send" id="hc-send" type="submit" aria-label="메시지 보내기">➤</button></form>'
+'<div class="hc-footer">이름·연락처·결제정보 입력 금지 · 처음부터 다시 상담하려면 “처음부터” 입력</div></section>'));
document.body.appendChild(root);
var button=root.querySelector('#hc-launcher');
var panel=root.querySelector('#hc-widget');
var close=root.querySelector('#hc-close');
var scroller=root.querySelector('#hc-chat-scroll');
var form=root.querySelector('#hc-form');
var input=root.querySelector('#hc-input');
var send=root.querySelector('#hc-send');
if(endpoint){root.querySelector('#hc-mode').textContent='AI 연결 설정';root.querySelector('#hc-mode-text').textContent='AI 서버 응답을 확인하며 상담합니다';}
var consultationState=null;
var recentTopic=null;
function naturalTurn(message,state,previousTopic){
 const m=String(message||'').trim().toLowerCase().replace(/[\s,.!?~…ㅋㅎ]+/g,'');
 const topic=/(레슨|강습|수업)/.test(m)?'lesson':/(피팅|피터)/.test(m)?'fitting':/(중고|매입|보상판매)/.test(m)?'used':/(부킹|골프장|티타임)/.test(m)?'booking':/(멤버십|실버|골드|회원권)/.test(m)?'member':/(드라이버|아이언|퍼터|웨지|클럽|샤프트)/.test(m)?'club':null;
 const ctx=topic||state?.topic||previousTopic;
 const a=(text,t=ctx,link)=>({text,topic:t||null,link});
 if(/^(안녕(하세요|하세용|하십니까)?|하이|헬로|hi|hello|반가워(요)?)$/.test(m))return a('안녕하세요! 하이람골프입니다. 골프에 관해 궁금한 점이 있으세요? 편하게 말씀해 주세요.');
 if(/^(감사(합니다|해요|해)?|고마워(요|용)?|땡큐|thanks|ㄱㅅ)$/.test(m))return a('천만에요! 더 궁금한 점이 있으시면 편하게 물어보세요.');
 if(/^(누구(세요|야|에요|예요)?|너뭐야|챗봇이야|ai야|사람이야)$/.test(m))return a('저는 하이람골프 자동 상담 도우미예요. 레슨, 피팅, 클럽 구매와 예약에 관한 기본 상담을 도와드려요.');
 if(/^(뭐물어봐도돼|질문(해도돼|해도되나요|있어요)|궁금한게있어요|문의요|상담가능(해요|한가요)?|상담좀(요)?|저기요|여보세요)$/.test(m))return a('그럼요. 어떤 점이 궁금하세요? 편하게 말씀해 주세요.');
 if(/^(잘가|안녕히계세요|다음에(올게|문의할게)(요)?|수고(하세요|해요|했어요)?)$/.test(m))return a('찾아주셔서 감사합니다. 다음에도 편하게 찾아주세요!');
 if(/^(네|넵|넹|예|응|ㅇㅇ|그래(요)?|알겠(습니다|어요|어)|알았(어요|어)|오케이|ok|좋아요|좋아|그렇군요|아하|맞아요|맞아)$/.test(m))return a(state&&state.answers.length<3?'네, 좋아요. 앞서 여쭤본 내용도 편하게 알려주시면 이어서 도와드릴게요.':'네, 알겠습니다. 더 궁금한 점이 있으세요?');
 if(/^(아니(요|에요|예요)?|ㄴㄴ|괜찮아요|됐어요|됐어)$/.test(m))return a('알겠습니다. 다른 궁금한 점이 생기면 말씀해 주세요.');
 if(/(대답을못|말이안통|답답|이해못|무슨말|뭔소리|뭐라는)/.test(m))return a('원하시는 답을 드리지 못했네요. 죄송해요. 궁금하신 내용을 다시 말씀해 주시면 그 질문부터 확인할게요.');
 if(/(환불|취소|해지|개인정보|비밀번호|로그인|회원가입|계좌이체|결제방법)/.test(m))return null;
 if(/(연습장|타석|시설).*(포함|별도|이용료|돈)/.test(m)&&ctx==='lesson')return a('연습장 이용료는 월 레슨비에 포함되지 않아요. 시설 이용료는 별도예요.');
 if(/(몇번|몇회|주몇|몇분|몇시간|시간얼마|한번에얼마나)/.test(m)&&ctx==='lesson')return a('안내 기준으로 주 2~3회, 한 번에 60분이에요. 월 총횟수와 보강 일정은 신청 전에 확인해요.');
 if(/(얼마|가격|비용|요금|레슨비|수강료|돈들|무료|유료|공짜|비싸)/.test(m)&&!/(예산|만원|원정도|원까지|원대|내외)/.test(m)){
  if(ctx==='lesson')return a('박형규 프로 월 레슨 안내가는 30만원이에요. 주 2~3회, 회당 60분이고 연습장 이용료는 별도예요. 총횟수와 일정은 신청 전에 확인해요.',ctx,{url:'lesson.html#lesson-plan',label:'레슨 안내'});
  if(ctx==='fitting')return a('기본 피팅 상담은 무료예요. 실제 측정이나 클럽 작업, 부품 비용은 별도 안내해 드려요.');
  if(ctx==='member')return a('실버는 월 9,900원(베타), 골드는 월 29,900원(상담 가능)이에요. 프리미엄·VIP는 별도 문의가 필요해요. 온라인 자동결제는 아직 준비 중이에요.');
  if(['used','club','booking'].includes(ctx))return a('정확한 금액은 실시간 조회가 어려워요. '+(ctx==='booking'?'희망 골프장과 날짜를 알려주시겠어요?':'어떤 모델을 알아보고 계신가요?'));
  return a('어떤 비용이 궁금하세요? 레슨비, 피팅 비용, 클럽 가격 중 말씀해 주세요.');
 }
 if(/(어디|위치|주소|찾아가|장소)/.test(m)&&!/(골프장|부킹|상품|배송)/.test(m))return a('레슨 안내 장소는 부산 강서구 명지국제8로10번길 38, 플러스시네마 6층 610호 SG GOLF Field 명지스크린이에요. 방문 전 일정을 확인해 주세요.',ctx,{url:'lesson.html#lesson-place',label:'레슨 장소'});
 if(/(몇시까지|영업시간|운영시간|상담시간|지금영업)/.test(m))return a('상담 접수 안내는 매일 밤 10시까지예요. 실제 방문과 레슨은 예약제로 운영해요.');
 if(/(초보|골린이|입문|처음).*(가능|돼|되나요|받을|괜찮)/.test(m))return a('물론이죠. 처음 시작하시는 분도 상담할 수 있어요. 클럽을 가지고 계신지, 골프 경험이 어느 정도인지 알려주시면 도와드릴게요.','lesson');
 if(/(슬라이스|훅|뒤땅|탑볼|생크).*(왜|원인|고치|어떡|어떻게|나요|나와|나요|나는데|나요|심해)/.test(m)||/^(슬라이스|훅|뒤땅|탑볼|생크)$/.test(m))return a('그런 미스샷은 타점, 클럽 페이스, 스윙 궤도 등 여러 원인에서 생길 수 있어요. 드라이버에서 주로 나오나요, 아이언에서도 나오나요?','fitting');
 return null;
}
function consultTurn(message,state,startTopic) {
  const m=String(message||'').trim().slice(0,500);
  const flows={
    lesson:{label:'레슨',questions:['골프를 처음 시작하시나요, 아니면 어느 정도 라운드 경험이 있으신가요?','가장 개선하고 싶은 부분은 무엇인가요? 예: 드라이버 방향성, 아이언 뒤땅, 숏게임, 스코어.','선호하는 레슨 요일이나 시간대를 알려주세요.'],names:['구력','목표','희망 일정'],finish:'레슨은 구력과 목표를 바탕으로 기초 또는 교정 중심으로 상담을 진행합니다. 박형규 프로 월 레슨 안내가는 30만원, 주 2~3회, 회당 60분이며 연습장 이용료는 별도입니다. 총횟수와 일정은 확정 전 확인합니다.'},
    fitting:{label:'피팅',questions:['현재 사용 중인 클럽이나 샤프트를 알려주세요. 잘 모르시면 모른다고 답해도 됩니다.','가장 자주 발생하는 구질이나 문제는 무엇인가요? 예: 슬라이스, 훅, 탄도가 낮음.','개선 목표와 예상 예산을 알려주세요.'],names:['사용 장비','구질','목표·예산'],finish:'기존 장비를 바로 교체하기보다 먼저 스윙과 타점, 클럽의 적합성을 확인하는 방향을 추천합니다. 상담은 무료이며 측정·작업 비용은 별도로 안내됩니다. 데이터 측정 전에는 정확한 샤프트 강도나 로프트를 확정할 수 없습니다.'},
    club:{label:'클럽 구매',questions:['어떤 종류의 클럽을 찾으시나요? 예: 드라이버, 아이언, 웨지, 퍼터.','현재 구력과 가장 중요한 목표는 무엇인가요? 예: 방향성, 비거리, 편안한 타감.','예산은 어느 정도이며 신품과 중고 중 어느 쪽을 선호하시나요?'],names:['클럽 종류','구력·목표','예산·선호'],finish:'말씀하신 조건에 맞춰 클럽 종류와 스펙을 비교하는 것이 좋습니다. 카탈로그에서 후보를 확인할 수 있으며 실제 재고, 가격, 상태와 적합성은 별도로 검증해야 합니다.'},
    used:{label:'중고·보상판매',questions:['구매, 판매, 보상판매 중 어떤 것을 원하시나요?','브랜드와 모델, 샤프트 또는 구성품을 알려주세요.','제품 상태와 희망 예산 또는 가격을 알려주세요.'],names:['거래 유형','모델·스펙','상태·가격'],finish:'중고 클럽은 모델, 구성품, 실물 상태, 정품 여부 등을 확인한 뒤 견적을 산정합니다. 사진이나 실물 확인 없이 매입 금액을 확정하지 않습니다.'},
    booking:{label:'골프장 부킹',questions:['어느 지역 또는 골프장을 원하시나요?','희망 날짜와 시간대는 언제인가요?','인원과 1인당 예상 예산을 알려주세요.'],names:['지역','희망 일정','인원·예산'],finish:'희망 조건에 맞는 티타임은 골프장 또는 외부 공식 예약 서비스에서 확인할 수 있습니다. 하이람골프에서는 실시간 잔여 티타임이나 예약 확정을 제공하지 않습니다.'}
  };
  if(/^(처음부터|다시 시작|상담 초기화|그만|취소)$/i.test(m))return {state:null,text:'상담 내용을 초기화했습니다. 레슨, 피팅, 클럽 추천, 중고·보상판매, 부킹 중 선택해 주세요.'};
  const explicit = startTopic || (/^(레슨|레슨 상담|레슨 예약|레슨 추천|골프 레슨)(을|이|은)?(\s*(받고 싶어요|하고 싶어요|신청|상담|예약|추천)(해 주세요|해주세요)?)?[.!?]?$/.test(m)?'lesson':/^(피팅|피팅 상담|클럽 피팅)(을|이|은)?(\s*(받고 싶어요|하고 싶어요|신청|상담|예약|추천)(해 주세요|해주세요)?)?[.!?]?$/.test(m)?'fitting':/^(클럽 추천|클럽 구매|드라이버 추천|아이언 추천|웨지 추천|퍼터 추천)(해 주세요|해주세요)?[.!?]?$/.test(m)?'club':/^(중고클럽|중고 클럽|보상판매|중고 매입|중고 상담)[.!?]?$/.test(m)?'used':/^(골프장 부킹|골프장 예약|부킹 상담|부킹)[.!?]?$/.test(m)?'booking':null);
  if(explicit&&flows[explicit]){const f=flows[explicit];return {state:{topic:explicit,answers:[]},text:f.label+' 상담을 시작하겠습니다. '+f.questions[0]};}
  if(!state||!flows[state.topic])return null;
  const f=flows[state.topic];
  if(/^(얼마(예요|에요|야|인가요)?|비용(은|이)?|가격(은|이)?|레슨비|요금(은|이)?)[? .!]*$/.test(m)){
    const t=state.topic==='lesson'?'월 레슨 안내가는 30만원이며 연습장 이용료는 별도입니다. 총횟수와 일정은 계약 전 확인합니다.':state.topic==='fitting'?'기본 상담은 무료이며 실제 측정 및 작업 비용은 별도 안내됩니다.':'실시간 가격이나 견적을 확인할 수 없어 금액을 확정해 드릴 수 없습니다.';
    return {state,text:t+(state.answers.length<f.questions.length?'\n\n'+f.questions[state.answers.length]:'')};
  }
  if(/(환불|개인정보|영업시간|운영시간|계좌이체|결제방법|재고|비밀번호|회원가입|로그인|위치|주소)/.test(m))return null;
  if(state.answers.length>=f.questions.length){return {state,text:'앞서 확인한 '+f.label+' 조건은 그대로 유지하고 있습니다. 추가 질문은 구체적으로 적어 주시거나, 새 상담을 시작하려면 “처음부터”라고 입력해 주세요.'};}
  const answers=state.answers.concat(m.slice(0,120));
  const next={topic:state.topic,answers};
  if(answers.length<f.questions.length)return {state:next,text:'확인했습니다. '+f.questions[answers.length]};
  const summary=answers.map((v,i)=>f.names[i]+': '+v).join('\n');
  const link=state.topic==='booking'?{url:'index.html#bookingClubs',label:'공식 부킹 서비스 보기'}:state.topic==='club'?{url:'catalog.html',label:'클럽 카탈로그 보기'}:{url:'reservation-request.html',label:'회원 예약 신청 페이지'};
  return {state:next,text:'상담 조건을 정리했습니다.\n'+summary+'\n\n'+f.finish+'\n\n이 대화만으로 예약·구매가 접수되거나 확정되지는 않습니다.',link};
}
var topics={
 club:{title:'클럽 추천',text:'사용 목적(비거리·방향성), 구력, 원하는 클럽 종류와 예산을 알려주시면 상담 방향을 안내할게요. 실제 재고와 가격은 직원이 확인해 드립니다.',url:'catalog.html',label:'클럽 둘러보기'},
 fitting:{title:'HYRAM 직접 피팅 상담',text:'김준용 마스터 피터가 직접 상담합니다. 지도 경력 7년을 바탕으로 스윙과 장비를 함께 살펴요. 상담은 무료이며 실제 측정·작업 비용은 별도 안내합니다. 사용 클럽, 샤프트, 구질 고민을 준비해 주세요.',url:'index.html?service=fitting#reserve',label:'HYRAM 피팅 직접 문의'},
 lesson:{title:'골프 레슨',text:'박형규 투어프로 월 레슨은 300,000원, 주 2~3회, 회당 60분이며 연습장 이용료는 별도입니다. 월 총횟수·5주차·보강은 결제 전 확정합니다. 일정은 공식 카카오톡에서 상담하세요. 공개 오픈채팅에는 연락처 등 개인정보를 올리지 마세요.',url:'https://open.kakao.com/o/gaQIRfSi',label:'공식 카카오톡 레슨 상담'},
 used:{title:'중고클럽 · 보상판매',text:'브랜드, 모델, 샤프트, 상태를 확인한 뒤 매입·보상판매 가능 여부를 상담해요. 사진과 최종 감정은 담당자 확인이 필요합니다.',url:'catalog.html',label:'TRADE & CARE 보기'},
 booking:{title:'골프장 · 스크린 부킹',text:'희망 지역·인원·날짜를 정한 뒤 공식 외부 부킹 서비스에서 티타임을 확인할 수 있어요. HYRAM 내 실시간 티타임 조회나 예약 확정, 키오스크 자동 접수는 아직 연결되지 않았습니다.',url:'index.html#bookingClubs',label:'부킹 상담 작성'},
 member:{title:'회원 혜택',text:'SILVER 월 9,900원(베타), GOLD 월 29,900원(상담 가능), PREMIUM·VIP 요금 문의입니다. 등급별 클럽 할인·정기 점검·레슨 할인·TRADE-IN 우선 혜택이 다릅니다. 클럽은 일반 판매 20% 할인과 회원 할인(실버 5%/골드 10%/프리미엄 15%) 중 고객에게 더 유리한 한 가지만 적용해요. 중복 할인은 안 되며, 일반 할인 20% 대상 클럽은 세 등급의 최종 구매가격이 같을 수 있어요. VIP는 별도 협의하고, 상품의 기준가·실제 할인 적용 여부는 담당자가 확인합니다. 사이트 유료 가입·자동갱신·즉시결제는 아직 미연동입니다.',url:'index.html#membership',label:'멤버십 사전 신청'},
 faq:{title:'하이람골프 자주 묻는 질문',text:'피팅 과정, 레슨비와 환불, 중고클럽, 방문 장소, 결제 및 부킹 안내 등 FAQ 15가지를 모아 두었어요.',url:'faq.html',label:'FAQ 15개 모두 확인'}
};

var knowledge=[];
var knowledgeLoaded=false;
var knowledgePromise=fetch('chat-knowledge.json',{cache:'no-store',credentials:'same-origin'})
  .then(function(res){if(!res.ok)throw new Error('Knowledge not available');return res.json()})
  .then(function(data){
    if(!data||!Array.isArray(data.entries))throw new Error('Knowledge invalid');
    knowledge=data.entries.filter(function(item){return item&&typeof item.title==='string'&&typeof item.answer==='string'&&Array.isArray(item.triggers)&&typeof item.url==='string'&&item.url.length<300});
    knowledgeLoaded=true;
  })
  .catch(function(){knowledgeLoaded=false;});
function normalizeQuestion(value){return String(value||'').toLocaleLowerCase('ko-KR').replace(/\s+/g,' ').replace(/[^\p{L}\p{N}%가-힣 ]/gu,' ').trim()}
function hasTrigger(text,trigger){
  var target=normalizeQuestion(trigger);
  if(!target)return false;
  if(/^[a-z0-9]+$/.test(target)&&target.length<=3) {
    return new RegExp('(^|[^a-z0-9])'+target+'([^a-z0-9]|$)','i').test(text);
  }
  return text.includes(target);
}
function lookupKnowledge(question){
  var normalized=normalizeQuestion(question);
  if(!knowledgeLoaded||!normalized||normalized.length<2)return null;
  var results=[];
  knowledge.forEach(function(item){
    var best=0,hits=0;
    item.triggers.forEach(function(trigger){if(hasTrigger(normalized,trigger)){hits++;best=Math.max(best,normalizeQuestion(trigger).length)}});
    if(!hits)return;
    var score=best*2+Math.min(hits,4)*3;
    if(item.id==='membershipdiscount' && /(할인|20%|회원가|중복)/.test(normalized) && /(멤버|회원|골드|실버|프리미엄|vip|20%)/.test(normalized))score+=15;
    if(item.id==='lessonrefund' && /(환불|취소|해지)/.test(normalized) && /(레슨|수강|회차|위약금|미수강)/.test(normalized))score+=15;
    if(item.id==='lessonprice' && /(가격|금액|비용|얼마|레슨비)/.test(normalized)&&/(레슨|수업|강습)/.test(normalized))score+=8;
    results.push({item:item,score:score});
  });
  results.sort(function(a,b){return b.score-a.score});
  if(!results.length)return null;
  return results[0].item;
}

function append(text,who,link){
 var node=document.createElement('div');node.className='hc-message hc-'+who;node.textContent=text;
 if(link){var wrap=document.createElement('div'),a=document.createElement('a');a.href=link.url;if(/^https:\/\//.test(link.url)){a.target='_blank';a.rel='noopener noreferrer';}a.textContent=link.label+' →';wrap.appendChild(a);node.appendChild(document.createElement('br'));node.appendChild(wrap);}
 scroller.insertBefore(node,root.querySelector('#hc-chat-info'));
 scroller.scrollTop=scroller.scrollHeight;
}
function quick(topic){
 var t=topics[topic];if(!t)return;
 append(t.title,'user');
 recentTopic=topic;
 var guided=consultTurn('',consultationState,topic);
 if(guided){consultationState=guided.state;append(guided.text,'bot',guided.link);return;}
 consultationState=null;append(t.text,'bot',{url:t.url,label:t.label});
}
function chooseTopic(message){
 var m=message.toLowerCase();
 if(/(중고|보상판매|매입|팔고)/.test(m))return 'used';
 if(/(피팅|샤프트|로프트|그립|스핀|캐리|탄도)/.test(m))return 'fitting';
 if(/(레슨|스윙|교육|입문|강습)/.test(m))return 'lesson';
 if(/(부킹|골프장|스크린|예약)/.test(m))return 'booking';
 if(/(회원|혜택|vip|실버|골드|멤버십)/.test(m))return 'member';
 if(/(클럽|드라이버|아이언|우드|가격|견적|재고|추천)/.test(m))return 'club';
 return null;
}
function toggle(force){
 var open=typeof force==='boolean'?force:panel.hidden;
 panel.hidden=!open;button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'HYRAM 상담 도우미 닫기':'HYRAM 상담 도우미 열기');
 if(open){input.focus()}else{button.focus()}
}
button.addEventListener('click',function(){toggle()});
close.addEventListener('click',function(){toggle(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){e.preventDefault();toggle(false)}});
document.querySelectorAll('[data-hyram-chat-open]').forEach(function(el){
 el.addEventListener('click',function(e){e.preventDefault();toggle(true);var topic=el.getAttribute('data-hyram-chat-topic');if(topic)quick(topic)});
});
document.querySelectorAll('[data-hyram-chat-product]').forEach(function(el){
 el.addEventListener('click',function(e){
  e.preventDefault();
  toggle(true);
  input.value=el.getAttribute('data-hyram-chat-product')+' 제품의 가격, 재고와 샤프트 구성 상담을 받고 싶어요.';
  input.focus();
 });
});
root.querySelectorAll('[data-topic]').forEach(function(el){el.addEventListener('click',function(){quick(el.getAttribute('data-topic'))})});
form.addEventListener('submit',async function(e){
 e.preventDefault();if(send.disabled)return;
 var message=input.value.trim();if(!message)return;
 input.value='';
 if(/\b(?:\d[ -]?){9,19}\b|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(message)){append('개인정보 보호를 위해 연락처·이메일·결제번호를 입력하지 말아 주세요. 해당 내용을 제외하고 다시 질문해 주세요.','bot');return;}
 append(message,'user');
 var natural=naturalTurn(message,consultationState,recentTopic);
 if(natural){recentTopic=natural.topic||recentTopic;append(natural.text,'bot',natural.link);return;}
 var guided=consultTurn(message,consultationState);
 if(guided){consultationState=guided.state;recentTopic=guided.state?.topic||null;append(guided.text,'bot',guided.link);return;}
 if(/(운영시간|영업시간|몇시|몇 시|상담시간)/.test(message)){append('상담 접수 안내는 매일 22:00까지입니다. 실제 방문·레슨은 사전 예약제이며 답변 시간은 운영 상황에 따라 달라질 수 있습니다.','bot',{url:'faq.html',label:'방문·운영 안내'});return;}
 if(/(위치|주소|찾아가|어디에|어디야)/.test(message)){append('레슨 안내 장소는 SG GOLF Field 명지스크린, 부산 강서구 명지국제8로10번길 38 플러스시네마 6층 610호입니다. 사업자등록 주소와는 별도이며 방문 전 일정을 확인해 주세요.','bot',{url:'lesson.html#lesson-place',label:'레슨 장소 확인'});return;}
 if(/(결제방법|결제는|계좌이체|온라인결제|카드결제)/.test(message)){append('거래 조건 확정 후 계좌이체·현장 결제 가능 방법을 개별 안내합니다. 사이트 온라인 즉시결제는 현재 준비 중이며, 카드정보를 이 채팅창에 입력하지 마세요.','bot',{url:'faq.html',label:'결제 안내 확인'});return;}
 if(/(자주 묻|faq|질문 목록|전체 안내)/i.test(message)){var ft=topics.faq;append(ft.text,'bot',{url:ft.url,label:ft.label});return;}
 if(/환불|취소|해지/.test(message)){var lessonRefund=/(레슨|수강|회차|강습)/.test(message)||(!/(상품|클럽|주문|멤버십|회원|부킹|골프장)/.test(message)&&consultationState&&consultationState.topic==='lesson');if(lessonRefund){append('박형규 프로 레슨은 실제 결제액에서 계약 회당 레슨비 × 실제 수강 회차를 차감한 잔액을 반환합니다. 회당 금액은 결제액 ÷ 계약 총횟수로 정하며 별도 위약금은 없습니다. 연습장 이용료는 별도 계약 기준입니다. 법정 권리를 우선합니다.','bot',{url:'refund.html#service',label:'레슨 환불 기준 확인'});}else{append('환불 대상이 레슨인지, 상품 구매인지, 멤버십 또는 부킹인지 알려주세요. 거래 유형별 조건이 다르며 법정 소비자 권리가 우선합니다.','bot',{url:'refund.html',label:'교환·환불 기준 확인'});}return;}
 if(/준비물|뭘.*가져|무엇.*준비/.test(message)){append('피팅 상담은 사용 클럽·샤프트 정보, 구질 고민과 측정 기록이 있으면 준비해 주세요. 레슨은 구력·목표·희망 일정을 알려주세요. 장비 대여와 시설 이용료는 방문 전에 확인합니다.','bot',{url:'lesson.html',label:'레슨 장소와 안내'});return;}
 if(/연습장.*(이용료|비용|포함)|타석.*(비용|포함)/.test(message)){append('박형규 프로 레슨비 월 300,000원에는 연습장 이용료가 포함되지 않습니다. 시설 이용료는 상담 시 별도로 확인해 주세요.','bot',{url:'lesson.html#lesson-plan',label:'레슨 조건 보기'});return;}
 await knowledgePromise;
 var matched=lookupKnowledge(message);
 if(matched){append(matched.answer,'bot',{url:matched.url,label:matched.label||matched.title});return;}
 var fallback=chooseTopic(message);
 if(fallback)recentTopic=fallback;
 if(!endpoint){
  if(fallback){var next=consultTurn('',consultationState,fallback);if(next){consultationState=next.state;append(next.text,'bot',next.link);}else{var t=topics[fallback];append(t.text,'bot',{url:t.url,label:t.label});}}
  else append('제가 아직 그 질문을 정확히 이해하지 못했어요. 골프 레슨이나 장비, 예약 중 어떤 내용인지 조금만 더 알려주시겠어요?','bot');
  return;
 }
 send.disabled=true;
 var ctrl=new AbortController(),timer=setTimeout(function(){ctrl.abort()},12000);
 try{
  var res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:message}),signal:ctrl.signal,credentials:'omit'});
  if(!res.ok)throw new Error('AI endpoint unavailable');
  var data=await res.json();
  if(!data||typeof data.answer!=='string'||!data.answer.trim())throw new Error('Empty AI response');
  append(data.answer.slice(0,2400),'bot');
 }catch(err){
  append('현재 실시간 AI 상담에 연결할 수 없어요. 기본 상담 안내로 도와드릴게요.','bot');
  if(fallback){var tt=topics[fallback];append(tt.text,'bot',{url:tt.url,label:tt.label})}
  else append('직원과 상담하시려면 아래 링크를 이용해 주세요.','bot',{url:'https://open.kakao.com/o/gaQIRfSi',label:'카카오 직원 상담'});
 }finally{clearTimeout(timer);send.disabled=false;input.focus()}
});
})();
