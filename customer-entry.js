/* Progressive enhancement for the GitHub home and the current public home.
 * No API, storage, analytics, booking, account or payment mutations. */
(() => {
  'use strict';
  const main = document.querySelector('main');
  const hero = main?.querySelector('.expert-hero, .hero');
  if (!hero || document.getElementById('customer-start')) return;

  const renderStatic = (target, markup) => {
    const parsed = new DOMParser().parseFromString(markup, 'text/html');
    target.replaceChildren(...Array.from(parsed.body.childNodes));
  };
  const kakao = 'https://open.kakao.com/o/gaQIRfSi';
  const publicHome = Boolean(document.querySelector('.expert-header'));
  const shop = publicHome ? 'catalog.html' : 'shop.html';
  const services = [
    ['레슨', '골프 레슨', '입문부터 스윙 교정까지 1:1 레슨 상담'],
    ['피팅', '클럽 피팅', '현재 클럽과 구질을 확인하고 헤드·샤프트 옵션을 비교합니다.'],
    ['클럽 구매', '클럽 구매', '예산과 원하는 사양에 맞춰 신품·중고 재고를 문의하세요.'],
    ['중고 판매', '중고 클럽 매입', '모델·사양·상태를 확인한 뒤 매입 가능 여부를 안내합니다.'],
  ];
  document.body.classList.add('customer-entry-enabled');
  if (publicHome) {
    const brand = document.querySelector('.expert-header a.brand');
    if (brand) {
      const logo = document.createElement('img');
      logo.className = 'customer-brand-logo site-brand-mark hyram-brand-logo';
      logo.src = 'images/hyram-signature-lux.svg?v=20261227-luxury2';
      logo.alt = '하이람골프 · HYRAM GOLF';
      logo.width = 300; logo.height = 80;
      brand.replaceChildren(logo);
      brand.setAttribute('aria-label', '하이람골프 홈');
    }
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon) favicon.href = 'images/hyram-friendly-mark.svg';
  }
  const heroActions = hero.querySelector('.expert-actions');
  if (heroActions) {
    // Replacing the links also removes the old per-link service-prefill listener.
    renderStatic(heroActions, `<a class="expert-btn primary" href="#customer-consult">무료 피팅 상담 시작</a><a class="expert-btn secondary" href="${shop}">클럽 라인업 보기</a>`);
  }
  const summary = hero.querySelector('.expert-summary');
  if (summary) summary.textContent = 'TrackMan 4로 탄도·스핀·캐리를 실측하고, 마스터 피터 김준용이 스윙에 맞는 클럽을 진단합니다. 피팅 상담은 무료입니다.';
  const homeStart = hero.querySelector('[data-customer-start]');
  if (homeStart) homeStart.href = '#customer-start';
  const headerTalk = document.querySelector('header .talk');
  if (headerTalk) {
    headerTalk.href = '#customer-consult'; headerTalk.removeAttribute('target');
  }

  const translations = new Map([
    ['SHOP', '클럽 구매'], ['CLUB SHOP', '클럽 구매'], ['USED', '중고클럽'],
    ['MASTER FITTER', '피팅 소개'], ['LESSON PRO', '레슨 소개'],
    ['FITTING · LESSON', '피팅·레슨'], ['BOOKING', '부킹 문의'],
    ['CONTACT', '상담하기'], ['GUIDE', '이용 안내'], ['FAQ', '자주 묻는 질문'],
  ]);
  document.querySelectorAll('header nav a, header .links a').forEach(a => {
    const label = translations.get(a.textContent.trim());
    if (label) a.textContent = label;
    if (['#reserve', '#consult'].includes(a.getAttribute('href'))) a.href = '#customer-consult';
  });
  if (!main.id) main.id = 'main-content';
  if (!document.querySelector('.skip-link, a[href="#main-content"]')) {
    const skip = document.createElement('a');
    skip.className = 'customer-skip'; skip.href = '#main-content'; skip.textContent = '본문 바로가기';
    document.body.prepend(skip);
  }
  const section = document.createElement('section');
  section.id = 'customer-start'; section.className = 'customer-start';
  section.setAttribute('aria-labelledby', 'customer-start-title');
  renderStatic(section, `
    <div class="customer-wrap">
      <div class="customer-heading"><h2 id="customer-start-title">레슨·피팅·클럽 상담</h2></div>
      <div class="customer-paths"></div>
      ${publicHome ? '<div class="customer-more"><a href="#membership">회원 혜택</a><a href="faq.html">자주 묻는 질문</a></div>' : ''}
    </div>`);
  const paths = section.querySelector('.customer-paths');
  for (const [kind, title, detail] of services) {
    const a = document.createElement('a');
    a.className = 'customer-path'; a.href = '#customer-consult'; a.dataset.customerKind = kind;
    const heading = document.createElement('h3'); heading.textContent = title;
    const description = document.createElement('p'); description.textContent = detail;
    const action = document.createElement('span'); action.className = 'customer-path-action'; action.textContent = '상담 준비하기 ↗';
    a.append(heading, description, action); paths.append(a);
  }
  hero.after(section);
  const previousPaths = main.querySelector('.expert-services');
  if (previousPaths) previousPaths.hidden = true;

  const consult = document.createElement('section');
  consult.id = 'customer-consult'; consult.className = 'customer-consult';
  consult.setAttribute('aria-labelledby', 'customer-consult-title');
  renderStatic(consult, `
    <div class="customer-wrap customer-consult-grid">
      <div class="customer-consult-copy"><h2 id="customer-consult-title">피팅·레슨 문의</h2>
        <p>TrackMan 4 실측 데이터 기반 피팅 상담은 무료입니다. 피팅은 현재 클럽과 자주 나오는 구질을, 레슨은 구력과 희망 일정을 알려주시면 상담에 도움이 됩니다.</p>
        <a class="customer-phone" href="tel:01096958222">대표 상담 전화 <span>010-9695-8222</span></a>
        <a class="customer-phone customer-ig" href="https://www.instagram.com/jyk_00111/" target="_blank" rel="noopener noreferrer">인스타그램 @jyk_00111 <span>↗</span></a>
      </div>
      <div class="customer-form-panel">
        <form id="customer-form">
          <label for="customer-kind">문의 유형</label>
          <select id="customer-kind" name="kind"><option>레슨</option><option>피팅</option><option>클럽 구매</option><option>중고 판매</option><option>기타 문의</option></select>
          <label for="customer-message">문의 내용 <span class="customer-optional">선택</span></label>
          <textarea id="customer-message" name="message" maxlength="1000" rows="3" aria-describedby="customer-message-help" placeholder="예: 드라이버가 오른쪽으로 자주 밀립니다. 현재 쓰는 샤프트부터 점검받고 싶습니다."></textarea>
          <p id="customer-message-help" class="customer-help">이름·전화번호·주소 등 개인정보는 적지 마세요.</p>
          <button class="customer-primary" type="submit">상담 내용 준비하기 <span aria-hidden="true">→</span></button>
        </form>
        <div id="customer-draft-panel" hidden>
          <label for="customer-draft">문자·카카오톡에 보낼 내용</label>
          <textarea id="customer-draft" readonly rows="5"></textarea>
          <a id="customer-sms" class="customer-primary" href="sms:01096958222">문자 상담 바로 보내기</a>
          <button id="customer-copy" class="customer-secondary" type="button">상담 내용 복사하기</button>
          <a id="customer-tel" class="customer-secondary" href="tel:01096958222">전화 상담 010-9695-8222</a>
          <a class="customer-primary customer-chat" href="${kakao}" target="_blank" rel="noopener noreferrer">카카오톡 열고 직접 보내기 ↗</a>
        </div>
        <p id="customer-status" class="customer-status" role="status" aria-live="polite"></p>
        <p class="customer-help customer-disclosure">작성한 내용은 문자·전화·카카오톡 중 편한 방법으로 직접 보내야 전달됩니다. 사이트에는 저장되지 않으며, 방문 일정은 상담 후 확정됩니다.</p>
      </div>
    </div>`);
  const oldConsult = document.getElementById('reserve');
  if (oldConsult) oldConsult.before(consult); else section.after(consult);

  const kind = document.getElementById('customer-kind');
  const message = document.getElementById('customer-message');
  // Catalog '이 상품 문의' handoff: keep the short consult form in step with the prefilled detailed form.
  const legacyMemo = document.getElementById('memo');
  if (legacyMemo && legacyMemo.value.trim().startsWith('문의 상품:')) {
    kind.value = '클럽 구매';
    message.value = legacyMemo.value.trim();
  }
  const draft = document.getElementById('customer-draft');
  const panel = document.getElementById('customer-draft-panel');
  const status = document.getElementById('customer-status');
  function invalidateDraft() {
    panel.hidden = true; draft.value = ''; status.textContent = '';
  }
  kind.addEventListener('change', invalidateDraft); message.addEventListener('input', invalidateDraft);
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-customer-kind]');
    if (!link) return;
    kind.value = link.dataset.customerKind; invalidateDraft();
    // Preserve native anchor navigation, including modifier-key/new-tab behavior.
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) {
      requestAnimationFrame(() => kind.focus({preventScroll: true}));
    }
  });
  document.getElementById('customer-form').addEventListener('submit', event => {
    event.preventDefault();
    draft.value = `[하이람골프 상담 문의]\n상담 주제: ${kind.value}\n${message.value.trim() || '상담 가능한 내용과 이용 방법을 알고 싶어요.'}`;
    panel.hidden = false;
    document.getElementById('customer-sms').href = 'sms:01096958222?body=' + encodeURIComponent(draft.value);
    status.textContent = '내용을 준비했어요. 문자·전화·카카오톡 중 편한 방법으로 직접 보내주세요. 아직 접수된 상태는 아니에요.';
    draft.focus({preventScroll: true});
  });
  document.getElementById('customer-copy').addEventListener('click', async () => {
    const value = draft.value;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(value);
      if (panel.hidden || draft.value !== value) return;
      status.textContent = '복사했어요. 문자·카카오톡에 붙여넣어 보내주세요. 아직 접수된 상태는 아니에요.';
    } catch (_) {
      if (panel.hidden || draft.value !== value) return;
      draft.focus(); draft.select();
      status.textContent = '자동 복사가 제한됐어요. 위 내용을 길게 누르거나 선택해 직접 복사한 뒤 카카오톡이나 문자에 보내주세요.';
    }
  });
  // Current public home keeps its existing detailed reservation form available.
  if (oldConsult) {
    const details = document.createElement('details'); details.className = 'customer-detailed';
    const summary = document.createElement('summary'); summary.textContent = '희망 날짜·시간으로 문의하기';
    oldConsult.before(details); details.append(summary, oldConsult);
    const reveal = () => {
      const target = /^#[\w-]+$/.test(location.hash) ? document.querySelector(location.hash) : null;
      if (location.hash === '#reserve' || (target && oldConsult.contains(target))) {
        details.open = true;
      }
    };
    reveal(); window.addEventListener('hashchange', reveal);
    document.addEventListener('click', event => {
      if (event.target.closest('a[href="#reserve"]')) details.open = true;
    });
  }

  const mobile = document.createElement('nav');
  mobile.className = 'customer-mobile'; mobile.setAttribute('aria-label', '빠른 메뉴');
  renderStatic(mobile, `<a href="${shop}">클럽 둘러보기</a><a class="customer-mobile-main" href="#customer-consult">상담 시작하기 <span aria-hidden="true">↗</span></a>`);
  document.body.append(mobile);
  document.querySelectorAll('.mobile-quick').forEach(e => { e.hidden = true; });
})();
