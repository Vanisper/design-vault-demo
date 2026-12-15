function m(o){return"/design-vault-demo/".replace(/\/$/,"")+"/"+o.replace(/^\/+/,"")}const g=`// 此模块仅在单个预览的隔离文档中运行，销毁 iframe 时一并释放。
function mountPreview(id, selector, run, options) {
  const find = (query) => document.querySelector(query);
  const all = (query) => [...document.querySelectorAll(query)];
  const root = find(selector);
  if (!root) throw new Error('找不到演示元素 ' + selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function action(label, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'example-action';
    button.textContent = label;
    button.addEventListener('click', onClick);
    document.body.append(button);
    return button;
  }

  function fillList(target) {
    target.replaceChildren();
    for (const name of ['晨光与薄雾', '山间一日', '海岸速写', '穿过松林', '落日之后', '夜色留白']) {
      const item = document.createElement('article');
      item.className = 'story';
      item.textContent = name;
      target.append(item);
    }
  }

  switch (id) {
    case 'frosted-sticky-header':
    case 'hide-on-scroll-header':
      fillList(find('main'));
      break;
    case 'collapsing-header':
      fillList(find('.ch-sub').nextElementSibling);
      break;
    case 'tracing-beam':
      fillList(root.appendChild(document.createElement('section')));
      break;
    case 'underline-draw':
    case 'spotlight-card':
    case 'parallax':
    case 'ripple':
    case 'tilt-3d':
    case 'magnetic':
    case 'link-preview':
    case 'accordion':
      return run(all(selector), options);
    case 'fade-in-up':
    case 'counter':
      return all(selector).forEach(el => run(el, options));
    case 'shared-element': {
      const detail = find('.detail');
      const hero = find('.detail .hero');
      const back = find('.back');
      let opened;
      root.onclick = event => {
        const cover = event.target.closest('.cover');
        if (!cover) return;
        opened = cover;
        const first = cover.getBoundingClientRect();
        const image = cover.querySelector('img');
        hero.src = image.src;
        hero.alt = image.alt;
        root.hidden = true;
        detail.hidden = false;
        run(first, hero, options);
        back.focus({ preventScroll: true });
      };
      back.onclick = () => {
        const first = hero.getBoundingClientRect();
        root.hidden = false;
        detail.hidden = true;
        run(first, opened, options);
        opened.focus({ preventScroll: true });
      };
      return;
    }
    case 'page-transition': {
      let next = false;
      root.textContent = '01　山间一日';
      const button = action('下一页 →', () => run(() => {
        next = !next;
        root.textContent = next ? '02　落日之后' : '01　山间一日';
        root.classList.toggle('sunset', next);
        button.textContent = next ? '← 返回' : '下一页 →';
      }, { ...options, direction: next ? 'back' : 'forward' }));
      return;
    }
    case 'layout-flip': {
      const buttons = all('.filters button');
      buttons.forEach(button => button.onclick = () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        run(root, () => {
          for (const item of root.children) {
            item.hidden = Boolean(button.dataset.tag) && item.dataset.tag !== button.dataset.tag;
          }
        }, options);
      });
      return;
    }
    case 'progress':
    case 'progress-ring':
    case 'wavy-progress': {
      const ctl = id === 'progress' ? null : run(root, options);
      let value = 0;
      const advance = () => {
        value = value === 0 ? 48 : value === 48 ? 78 : value === 78 ? 100 : 0;
        if (id === 'progress') {
          run(root, value, options);
          find('#upload-note').textContent = '模拟上传 · ' + value + '%';
        } else if (id === 'progress-ring') ctl.set(value);
        else ctl.setValue(value);
      };
      action('切换进度', advance);
      requestAnimationFrame(() => requestAnimationFrame(advance));
      return;
    }
    case 'spring':
      return run(root, [{ translate: '0 -80px', scale: 0.92 }, { translate: '0 0', scale: 1 }], options);
    case 'confetti-burst':
      root.onclick = () => {
        root.textContent = '已完成 ✓';
        run(root, options);
      };
      return;
    case 'slide-panel': {
      const panel = run(root, { ...options, side: 'left' });
      const button = find('#menu-button');
      button.onclick = () => panel.toggle();
      find('#drawer-close').onclick = () => panel.close();
      root.addEventListener('panelchange', e => button.setAttribute('aria-expanded', String(e.detail.open)));
      return;
    }
    case 'shake':
      find('#password').placeholder = '留空试试';
      find('#login').onsubmit = () => {
        const empty = !find('#password').value;
        find('#password').setAttribute('aria-invalid', String(empty));
        find('#password-error').textContent = empty ? '示例校验 · 请填写内容' : '示例校验通过';
        if (empty) run(root, options);
      };
      return;
    case 'crossfade':
    case 'blinds-swap': {
      const ctl = run(root, options);
      find(id === 'crossfade' ? '#next-photo' : '#poster-next').onclick = () => ctl.next();
      return;
    }
    case 'loading-button': {
      find('#email').value = 'demo@example.com';
      const ctl = run(root, options);
      find('#subscribe').onsubmit = () => ctl.run(() => pause(1050));
      return;
    }
    case 'theme-circle-reveal':
      return run(root, root.querySelector('button'), options);
    case 'toast-stack': {
      const stack = run(root, options);
      let n = 0;
      const add = () => stack.push(['已保存草稿', '已添加书签', '已更新封面'][n++ % 3]);
      add();
      action('添加通知', add);
      return;
    }
    case 'modal-dialog':
      return run(root, { ...options, trigger: find('#open-btn') });
    case 'hold-to-confirm':
      return run(root, { ...options, onConfirm: () => {
        find('.htc-label').textContent = '已确认 ✓';
      } });
    case 'scroll-edge-fade':
      root.onclick = e => {
        if (!e.target.matches('button')) return;
        all('.chip-bar button').forEach(b => b.classList.toggle('is-on', b === e.target));
        e.target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'instant' : 'smooth' });
      };
      break;
    case 'elastic-tab-indicator': {
      const ctl = run(root, { ...options, pages: find('.eti-pages') });
      const button = find('.eti-slow-toggle');
      button.onclick = () => {
        const slow = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(slow));
        ctl.setTimeScale(slow ? 0.3 : 1);
      };
      return;
    }
    case 'chat-stick-bottom': {
      const append = text => {
        const line = document.createElement('div');
        line.className = 'msg';
        line.textContent = text;
        root.append(line);
      };
      ['对比稿已经整理好了', '先试下折叠标题？', '好，我再看看窄屏'].forEach(append);
      root.scrollTop = root.scrollHeight;
      const input = find('.chat-composer input');
      find('.chat-composer button').onclick = find('.chat-composer').onsubmit = () => {
        append(input.value.trim() || '新的演示消息');
        input.value = '';
      };
      break;
    }
    case 'split-flap': {
      const ctl = run(root, options);
      let minutes = 42;
      root.setAttribute('role', 'button');
      root.tabIndex = 0;
      root.onclick = () => ctl.set('08:' + String(++minutes % 60).padStart(2, '0'));
      root.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          root.click();
        }
      };
      return;
    }
    case 'section-spy':
      root.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (link && !event.defaultPrevented) {
          event.preventDefault();
          find(link.hash).scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
        }
      });
      break;
    case 'pull-refresh': {
      let count = 0;
      const ctl = run(root, { ...options, onRefresh: async signal => {
        await pause(750);
        if (signal?.aborted) return;
        const li = document.createElement('li');
        li.textContent = '刚刚 · 新的本地消息 ' + ++count;
        root.querySelector('ul').prepend(li);
      } });
      find('[data-refresh]').onclick = () => ctl.refresh();
      return;
    }
    case 'line-morph': {
      const ctl = run(root, options);
      const buttons = all('[data-range]');
      buttons.forEach(btn => btn.onclick = () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        ctl.set(btn.dataset.range === 'week' ? [38,52,44,66,58,72,60] : [62,48,70,40,56,36,50]);
      });
      return;
    }
    case 'scroll-page-turn': {
      const ctl = run(root, options);
      find('[data-pt-next]').onclick = () => ctl.next();
      find('[data-pt-prev]').onclick = () => ctl.prev();
      root.addEventListener('pagechange', e => {
        find('[data-pt-count]').textContent = '第 ' + (e.detail.index + 1) + ' 页 / 共 ' + e.detail.pages + ' 页';
      });
      return;
    }
    case 'otp-digit-fill': {
      const ctl = run(root, options);
      ctl.fill('482916');
      action('换一组示例数字', () => ctl.fill(String(Math.floor(Math.random() * 900000) + 100000)));
      return;
    }
    case 'text-reveal-highlight': {
      const ctl = run(root, options);
      if (reduced) return ctl.playSequence();
      const update = () => ctl.setProgress(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
      addEventListener('scroll', update, { passive: true });
      update();
      return;
    }
    case 'number-flow': {
      const ctl = run(root, options);
      let current = '128';
      const flip = () => {
        const next = current === '128' ? '256' : '128';
        if (reduced) ctl.resetTo(next);
        else {
          ctl.prepare(current, next);
          requestAnimationFrame(() => requestAnimationFrame(() => ctl.settle()));
        }
        root.setAttribute('aria-label', next);
        current = next;
      };
      action('切换数字', flip);
      flip();
      return;
    }
  }
  return run(root, options);
}

function prepareStage(id) {
  document.addEventListener('submit', event => event.preventDefault(), true);
  document.addEventListener('click', event => {
    if (event.target.closest('a[href="#"]')) event.preventDefault();
  });
  document.querySelectorAll('input,form').forEach(el => el.setAttribute('autocomplete', 'off'));
  const targets = {
    'scroll-edge-fade': '.chip-bar',
    'collapsing-header': '.ch-view',
    'horizontal-scroll': '.hg',
    'scrollytelling': '.st',
    'scroll-page-turn': '.pt-book',
    'portal-zoom': '.pz-view',
    'chat-stick-bottom': '#chat'
  };
  addEventListener('message', event => {
    if (event.source !== parent || event.data !== 'vault:scroll') return;
    const node = targets[id] ? document.querySelector(targets[id]) : document.scrollingElement;
    const horizontal = id === 'scroll-edge-fade';
    const size = horizontal ? node.clientWidth : node.clientHeight;
    const max = (horizontal ? node.scrollWidth : node.scrollHeight) - size;
    const from = horizontal ? node.scrollLeft : node.scrollTop;
    // 翻页按完整页高计数，通用的短距离滚动会让画面和页码错位。
    const next = id === 'scroll-page-turn' ? (Math.floor(from / size) + 1) * size : from + size * 0.7;
    const to = from >= max - 2 ? 0 : Math.min(max, next);
    node.scrollTo({
      [horizontal ? 'left' : 'top']: to,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  });
}
`,f=`/* 只用于隔离预览，补充原始片段假定由业务页提供的版式。 */
* { box-sizing: border-box; }
[hidden] { display: none !important; }
:root { color: #19233c; --blue: #284dd3; --paper: #f0f3ff; }
html { background: var(--paper); }
body {
  min-height: 100vh; margin: 0; padding: 5vmin;
  font: 16px/1.55 system-ui, "PingFang SC", sans-serif;
  display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 15px;
}
body > * { max-width: 100%; flex: none; }
:where(button, input) { font: inherit; }
:where(button, summary, [role=button]) { cursor: pointer; }
:where(button) { color: inherit; background: transparent; border: 0; }
:where(input:not([type=checkbox])) { min-width: 0; max-width: 100%; }
:where(ul, ol, figure, h1, h2, h3, p) { margin: 0; }
:where(ul, ol) { padding: 0; list-style: none; }
:where(h1) { font-size: clamp(25px, 7vw, 48px); letter-spacing: -.05em; line-height: 1.22; }
:where(h2) { font-size: clamp(20px, 5vw, 34px); }
a { color: inherit; text-decoration: none; }
img { display: block; max-width: 100%; }
:focus-visible { outline: 3px solid #6f83f3; outline-offset: 3px; }
body > button:not(.htc-btn,.mm-btn), .example-action, .cta, .btn, .lb, #login-button, .back,
.chat-composer button, .filters button, [data-range], [data-pt-prev], [data-pt-next], #drawer-close, .tcr button {
  background: var(--blue); color: white; border-radius: 12px;
  min-height: 44px; padding: 10px 22px; font-weight: 600; box-shadow: 0 4px 12px #2d46bc18;
}
.filters button, [data-range], [data-pt-prev], [data-pt-next] { padding: 8px 14px; }
.filters [aria-pressed=false], [data-range][aria-pressed=false], .btn + .btn { background: white; color: var(--blue); }
#login, #subscribe, .atm-card, .fl-form, .skeleton, .dc-list, .sp-panel, .chat-window, .pr-scroll, .flip-front, .flip-back {
  padding: 18px; background: white; border: 0; border-radius: 16px; box-shadow: 0 8px 24px #3544630d;
}
#login, #subscribe, .dc-list, .contact, .detail, .post, #drawer nav { display: grid; gap: 10px; }
#login input, #subscribe input, .chat-composer input { border: 1px solid #ccd2e0; padding: 9px; border-radius: 8px; }
#password-error { color: #a73324; }
#login, #subscribe, .atm-card, .fl-form, .skeleton, .chat-window, .cb, .stp-bar, .lm-chart, .pg, .wp-track, .sg-sign, .pr-scroll { width: min(88vw, 360px); }
body[data-id="line-mask-reveal"] { background: #1f3294; color: white; }
.lmr-line { font-size: clamp(34px, 10vw, 62px); }
.lmr-line + .lmr-line { color: #b3f4d7; }
.cards, .works, .stats, .covers, .focus-cards, .shelf, .site-nav, #menu, .filters, .chat-composer, [aria-label="翻页"] {
  display: flex; align-items: center; justify-content: center; gap: 12px;
}
#cards li, .stats li, .works > li, .mq-list li, .chip-bar button, #toast, .mm-btn {
  background: white; border-radius: 12px; padding: 14px; box-shadow: 0 6px 24px #3544630d;
}
#cards li { padding: 26px 12px; font-weight: 650; }
#cards li::before { content: ""; display: block; background: #6b84f6; width: 28px; height: 28px; border-radius: 50%; margin-bottom: 25px; }
#cards li:nth-child(2)::before { background: #fe815f; border-radius: 4px; }
#cards li:last-child::before { background: #45ba99; border-radius: 60% 0; }
.stats li { text-align: center; }
.counter { display: block; font-size: min(7vw, 36px); color: var(--blue); }
#artwork, #artwork img, #cover, #work, .post img, .ba, .cf-stack, .bs-stage { border-radius: 14px; width: min(85vw, 105vh, 480px); }
.post img { width: auto; height: min(38vh, 180px); }
#work img, .cover img, .lift img, .photo img, .cf-stack img { border-radius: 12px; }
.cover { padding: 0; display: block; }
.covers .cover, .lift, .works .cover, .photo { width: min(38vw, 180px); }
.photo img, .lift img, .works .cover img { height: 42vh; object-fit: cover; }
.detail .hero { max-height: 62vh; border-radius: 12px; }
body[data-id="spotlight-card"], body[data-id="border-beam"], body[data-id="voice-orb"] { color: #f2f3ff; background: #111523; }
[data-spotlight] { padding: 22px; border: 1px solid #ffffff24; border-radius: 16px; background: #20273a; }
.site-nav a, #menu a, .ti button { font-size: 18px; font-weight: 600; padding: 12px; }
[data-preview], #hero a { color: var(--blue); text-decoration: underline; }
body > p { max-width: 28em; }
body[data-id="hand-drawn-circle"] { font-size: min(5vw, 26px); background: #fff4dd; }
body[data-id="ripple"] { flex-direction: row; }
.marquee { width: min(94vw, 490px); }
.mq-list li { padding: 18px 32px; font-size: 20px; white-space: nowrap; }
.mq-list li:nth-child(odd), .chip-bar .is-on { color: white; background: var(--blue); }
.shelf { gap: 22px; }
.book { --book-width: min(34vw, 140px); }
.works li { text-align: center; }
#drawer { padding: 32px; }
#drawer nav { margin-bottom: 32px; }
.beam-host { width: min(76vw, 310px); }
#hero, .aurora-host, .ag, .grain, .mb, .fs, .stf, .mb-host, .da-host, .tcr {
  width: 100%; min-height: 80vh; display: grid; align-content: center; gap: 10px; padding: 8%; border-radius: 16px;
}
body:is([data-id="aurora"],[data-id="animated-gradient"],[data-id="floating-shapes"],[data-id="grain-overlay"],[data-id="starfield"],[data-id="diffused-aura"],[data-id="meteor-beams"],[data-id="morphing-blob"]) { padding: 0; }
body :is(.aurora-host,.ag,.grain,.mb,.fs,.stf,.mb-host,.da-host) { min-height: 100vh !important; border-radius: 0 !important; }
.mb-host { background: #0c1731; color: white; }
.tcr button { justify-self: start; }
.pr button { width: 56px; height: 56px; background: white; font-size: 24px; border-radius: 50%; }
.dr-list, .sd-list, .sp-panel { width: min(90vw, 340px); }
.dr-list li, .sd-list li, .pr-content li, .msg { margin: 6px 0; background: white; border-radius: 10px; padding: 10px; }
.dr-list li { padding: 4px; }
.drag-handle { cursor: grab; }
.flip { width: min(74vw, 280px); }
.flip-front, .flip-back { min-height: 165px; display: grid; align-content: center; gap: 6px; }
.flip-front { background: #172d65; color: white; }
#gallery, #poster { width: min(80vw, 93vh, 420px); }
#gallery figcaption, #poster figcaption { margin-top: 6px; }
#toasts { min-height: 152px; }
#trail { width: 100%; background: #fff9; border: 1px dashed #8b9ac3; border-radius: 16px; }
#trail::before { content: "在这里移动指针"; position: absolute; inset: 0; display: grid; place-items: center; color: #596480; }
.eti-shell { width: 100%; padding: 12px; border-radius: 12px; }
.eti-tabs { width: 100%; justify-content: space-between; }
.eti-tab { padding: 12px .5vw; font-size: clamp(12px, 4.6vw, 22px); }
.eti-page { font-size: min(4vw, 17px); padding: 12px; }
body[data-id="liquid-glass"] { background: radial-gradient(ellipse at 60% 80%, #980047 0 18%, transparent 46%), linear-gradient(145deg,#121644,#574cf4 45%,#ff936c); color: white; }
.lg-card { padding: 32px; }
.lg-body b { display: block; font-size: 26px; }
.pg-grid { gap: min(5vw, 25px); color: #1e45ce; }
.vo-orb { width: 114px; height: 114px; }
.gm-fg { color: white; }
.push-viewport, .present-viewport { height: 84vh; max-width: 400px; border-radius: 18px; }
.push-page, .present-bg, .present-sheet { padding: 22px; }
.push-page header, .present-bg header, .present-sheet header { display: flex; justify-content: space-between; margin-bottom: 18px; }
.push-page button, .present-viewport button { padding: 12px; color: var(--blue); }
.ds { width: min(100%, 100vh, 470px); }
.chat-head { font-weight: 700; }
#chat { height: 46vh; }
.msg, .pr-content li { background: var(--paper); }
.msg b { display: block; color: var(--blue); font-size: 12px; }
.chat-composer input { flex: 1; }
.sf-board, .nf-value { font-size: clamp(44px, 15vw, 95px); font-weight: 750; }
.dm-item svg { width: 24px; height: 24px; }
.pr-scroll { height: 57vh !important; }
.lm-plot { color: var(--blue); height: 48vh !important; }
.holo-card { width: min(78vw, 295px); min-height: 158px; }
.deck-stage { cursor: pointer; }
#app { width: min(84vw, 380px); padding: 44px 18px; font-size: 24px; color: #fff; background: #196869; border-radius: 16px; }
#app.sunset { background: #ad432b; }

/* 整页滚动的例子需要真实文档高度，内滚动例子由各自的视口接管。 */
body:is([data-id="hide-on-scroll-header"],[data-id="frosted-sticky-header"],[data-id="adaptive-header-color"],
  [data-id="parallax"],[data-id="scroll-line-draw"],[data-id="stacking-cards"],[data-id="section-spy"],
  [data-id="tracing-beam"],[data-id="text-reveal-highlight"]) { display: block; padding: 0; }
.story, .sc-list .work, .hg-track article, .doc section { background: #f7cdbd; padding: 8%; border-radius: 14px; font-size: 22px; font-weight: 600; }
.story:nth-child(even), .sc-list .work:nth-child(even), .hg-track article:nth-child(even), .doc section:nth-child(even) { background: #c4dbff; }
.story:nth-child(3n), .sc-list .work:nth-child(3n), .hg-track article:nth-child(3n) { background: #b0e3d5; }
.story { min-height: 40vh; margin: 12px; }
.sc-list, .tb { margin: 14px; padding-bottom: 36vh; }
.sc-list .work { min-height: 59vh; margin-bottom: 10vh; }
body[data-id="parallax"] { padding-block: 20vh 70vh; }
.px-section { display: grid; place-items: center; color: white; text-shadow: 0 2px 14px #0009; }
.sketch { padding: 48vh 9vw 72vh; color: var(--blue); }
.doc { display: grid; grid-template-columns: 82px 1fr; gap: 8px; padding: 12px; }
.ss-toc { display: grid; position: sticky; top: 16px; align-self: start; }
.ss-toc a { padding: 10px; }
.doc section { min-height: 92vh; margin-bottom: 12px; }
body[data-id="text-reveal-highlight"] { min-height: 200vh; }
.trh-block { width: 80%; font-size: clamp(24px, 6vw, 38px); position: sticky; top: 28vh; margin: auto; }
.hg,.st,.ch-view,.pz-view,.pt-book { width: 100%; }
.ch-view { height: 88vh !important; }
.ch-bar button { z-index: 1; }
.ch-view .story { margin-inline: 0; }
.pz-view { overflow: auto; background: #10162b; color: #fff; border-radius: 16px; }
.pz-view,.pz-sticky { height: 84vh; }
.pz-portal { font-size: min(11vw, 60px); }
.pt-book { height: 66vh !important; }
.pt-page { padding: 9%; }
.chip-bar { display: flex; gap: 8px; max-width: min(90vw, 340px); }
.chip-bar button { flex: none; }
@media (max-width: 380px) {
  .cards, .stats, .covers, .focus-cards, .shelf, .works, .site-nav, .filters { gap: 6px; }
  .stats li, .works li, [data-spotlight] { padding: 10px; }
  body > button, .btn, [data-pt-prev], [data-pt-next] { padding-inline: 10px; }
  .autohide { gap: 8px !important; padding: 0 10px !important; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`;function s(o){return JSON.stringify(o).replaceAll("<","\\u003c")}function b(o,t,n,e){const r={},i=[];for(const{key:a,defaultVal:l,unit:c}of t.params){const p=n.get(a)??l;if(r[a]=typeof l=="number"?Number(p):String(p),!t.js){const u=c==="°"?"deg":c==="倍"?"":c;i.push("--vault-"+a+":"+r[a]+u)}}const h=t.js?`mountPreview(${s(o)}, ${s(t.selector)}, ${t.entry}, ${s(r)});`:"",d=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">
    <meta name="referrer" content="no-referrer">
    <style>${t.css}
${f}
:root{${i.join(";")}}</style>
    <script>
      const reportVaultError = () => parent.postMessage('vault:error','*');
      addEventListener('error', reportVaultError, true);
      addEventListener('unhandledrejection', reportVaultError);
    <\/script></head>
    <body data-id="${o}">${t.html}
      <script type="module">
        ${t.js}
        ${g}
        prepareStage(${s(o)});
        ${h}
        parent.postMessage('vault:ready','*');
      <\/script>
    </body></html>`;return e?d.replaceAll("(prefers-reduced-motion: reduce)","(min-width: 0px)").replaceAll("(prefers-reduced-motion: no-preference)","(max-width: 0px)"):d}class x extends HTMLElement{sample;frame;pending;visible=!1;timer=0;listeners=new AbortController;motion=matchMedia("(prefers-reduced-motion: reduce)");get compact(){return this.hasAttribute("compact")}get canvas(){return this.querySelector(".motion-canvas")}get form(){return this.querySelector("form")}resize=new ResizeObserver(()=>this.fit());observer=new IntersectionObserver(t=>{this.visible=t[t.length-1].isIntersecting,this.sync()});connectedCallback(){this.listeners=new AbortController;const{signal:t}=this.listeners;this.observer.observe(this.canvas),this.compact&&this.resize.observe(this.canvas),this.addEventListener("click",n=>{const e=n.target.closest("button");e&&(e.hasAttribute("data-replay")&&this.play(),e.hasAttribute("data-scroll")&&this.frame?.contentWindow?.postMessage("vault:scroll","*"),e.hasAttribute("data-reset")&&(this.form?.reset(),this.updateLabels(),this.play()))},{signal:t}),this.form?.addEventListener("input",()=>{this.updateLabels(),clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.play(),95)},{signal:t}),this.motion.addEventListener("change",()=>this.play(),{signal:t}),document.addEventListener("visibilitychange",()=>this.sync(),{signal:t}),window.addEventListener("message",n=>{!this.frame||n.source!==this.frame.contentWindow||(n.data==="vault:error"&&this.fail(),n.data==="vault:ready"&&(this.dataset.state="ready",this.querySelector("[data-message]").textContent=""))},{signal:t})}disconnectedCallback(){this.listeners.abort(),this.observer.disconnect(),this.resize.disconnect(),this.stop()}sync(){!this.visible||document.hidden?this.compact&&this.stop():!this.frame&&!this.pending&&this.play()}updateLabels(){this.querySelectorAll("input[type=range]").forEach(t=>{const n=t,e=n.closest("label")?.querySelector("output");e&&(e.value=n.value+(n.dataset.unit??""))})}stop(){clearTimeout(this.timer),this.pending?.abort(),this.pending=void 0,this.frame?.remove(),this.frame=void 0,this.compact&&(this.sample=void 0),this.dataset.state="idle"}fail(){this.stop(),this.dataset.state="error",this.querySelector("[data-message]").textContent="演示暂不可用，可重试或查看原文"}fit(){if(!this.frame||!this.compact)return;const t=this.canvas.clientWidth/480;t&&(this.frame.style.width="480px",this.frame.style.height=this.canvas.clientHeight/t+"px",this.frame.style.transform="scale("+t+")")}async play(){if(clearTimeout(this.timer),this.compact&&(!this.visible||document.hidden))return;const t=this.dataset.effect;if(!this.sample){if(this.pending)return;this.dataset.state="loading",this.querySelector("[data-message]").textContent="载入演示…";const e=new AbortController;this.pending=e;try{const r=await fetch(m("/previews/"+encodeURIComponent(t)+".json"),{signal:e.signal});if(!r.ok)throw new Error("预览文件不可用");const i=await r.json();if(e.signal.aborted)return;this.sample=i,this.pending=void 0}catch{e.signal.aborted||this.fail();return}}const n=document.createElement("iframe");n.sandbox.add("allow-scripts"),n.title=this.dataset.title+" · 交互预览",n.referrerPolicy="no-referrer",n.srcdoc=b(t,this.sample,new FormData(this.form??void 0),this.motion.matches),this.frame?.remove(),this.frame=n,this.fit(),this.dataset.state="playing",this.canvas.append(n)}}customElements.define("motion-preview",x);
