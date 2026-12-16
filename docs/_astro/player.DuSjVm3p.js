function E(o){return"/design-vault-demo/".replace(/\/$/,"")+"/"+o.replace(/^\/+/,"")}function d(o){return JSON.stringify(o).replaceAll("<","\\u003c")}function x(o,t,e){return e&&t==="ms"?o*2:o}const S=new Set(["auth-tab-morph","card-deck-shuffle","chat-stick-bottom","drag-reorder","draw-check","elastic-tab-indicator","elastic-toggle","expanding-search","floating-label","hold-to-confirm","loading-button","otp-digit-fill","password-peek","present-sheet","scroll-page-turn","shake","slide-panel","slide-to-verify","stagger","step-indicator","swipe-dismiss"]);function A(o,t){return!t.js||S.has(o)}function q(o,t,e,n){const{values:r,reduced:a,reference:h,slow:s,cue:c}=e,i=h?void 0:t.revision,l=i?.js??i?.adapter,m=i?.js?"":t.js,w=m?t.entry:"undefined",f={},b=[];for(const{key:p,defaultVal:g,unit:u}of t.params){const v=r.get(p)??g;if(f[p]=typeof g=="number"?x(Number(v),u,s&&!a):String(v),!t.js){const k=u==="°"?"deg":u==="倍"?"":u;b.push("--vault-"+p+":"+f[p]+k)}}const y=t.js?`await mountPreview(${d(o)}, ${d(t.selector)}, ${w}, ${d(f)}, ${l?"enhance":"mountReference"});`:"await waitForLayout(document.documentElement);";return`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'">
    <meta name="referrer" content="no-referrer">
    <style id="stage-style">${t.css}
${n.stageCss}
${i?.css??""}
:root{${b.join(";")}}</style>
    <script>
      const reportVaultError = () => parent.postMessage('vault:error','*');
      addEventListener('error', reportVaultError, true);
      addEventListener('unhandledrejection', reportVaultError);
    <\/script></head>
    <body data-id="${o}">${i?.html??t.html}
      <script type="module">
        stageMedia(${!!a});
        ${m}
        ${n.stageJs}
        ${m?n.referenceJs:""}
        ${l??""}
        prepareStage(${d(o)}, ${d(c??"")});
        ${y}
        parent.postMessage('vault:ready','*');
      <\/script>
    </body></html>`}const C=`/* 只用于隔离预览，补充原始片段假定由业务页提供的版式。 */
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
/* 手机同屏对照时缩小留白，按钮仍保留原来的触控高度。 */
@media (max-height: 290px) {
  body { padding-block: 6px; gap: 8px; }
}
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
#login, #subscribe, .atm-card, .fl-form, .skeleton, .chat-window, .stp-bar, .lm-chart, .pg, .wp-track, .sg-sign, .pr-scroll { width: min(88vw, 360px); }
.cb { width: min(75vw, 360px); }
.cb-node { font-size: clamp(13px, 4.4vw, 16px); padding: .35em .58em; }
/* 光点按像素走完整条线，透明的载体不需要再占一段轨道的宽度。 */
.cb-track .cb-beam { width: 0; }
body[data-id="line-mask-reveal"] { background: #1f3294; color: white; }
.hello { font-size: clamp(22px, 8vw, 42px); text-wrap: balance; }
body[data-id="hand-drawn-circle"] > p { max-width: 15em; line-height: 1.9; text-wrap: balance; }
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
.counter { display: block; overflow: clip; font-size: min(7vw, 36px); color: var(--blue); }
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
#trail { width: 100%; max-height: 90vh; background: #fff9; border: 1px dashed #8b9ac3; border-radius: 16px; }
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
.deck-stage { cursor: pointer; max-width: min(100%, 70vw); }
.deck-toggle { position: absolute; inset: 0; z-index: 4; padding: 0; border-radius: 14px; }
.deck-stage :is(.deck-top, .deck-mid) {
  display: grid;
  align-content: start;
  gap: 3px;
  border: 0;
  padding: 16px 18px;
  font-size: 14px;
  color: #103d48;
  background: radial-gradient(circle at 78% 30%, #fff9d0 0 18px, transparent 19px),
    linear-gradient(155deg, transparent 61%, #78bcb6 61% 74%, #327f82 74%), #d8f0ed;
}
.deck-stage strong { font-size: 20px; }
.deck-stage .deck-mid {
  color: #582033;
  background: radial-gradient(circle at 78% 44%, #ff8054 0 21px, transparent 22px),
    linear-gradient(150deg, transparent 60%, #bc6862 60% 71%, #894356 71%), #ffe1bd;
}
.deck-stage.is-shuffling .deck-top {
  /* 卡堆居中。扣除阴影后只用右侧余量的九成，给弹性曲线越过终点留出空间。 */
  --room: max(0px, (50vw - 50% - 8px) * .9);
  transform: translateX(min(var(--cds-offset), calc(var(--room) * var(--deck-ratio))));
}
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
/* 详情离屏时保留输入和滚动位置，只冻结背景等 CSS 动画。 */
html[data-paused] *, html[data-paused] *::before, html[data-paused] *::after { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`,z=`// 此模块仅在单个预览的隔离文档中运行，销毁 iframe 时一并释放。
// 部分浏览器只向顶层页面传递减动偏好。隔离页内有两种写法，matchMedia 和 window.matchMedia。
function stageMedia(initial) {
  const native = window.matchMedia.bind(window);
  const query = Object.assign(new EventTarget(), { media: '(prefers-reduced-motion: reduce)', matches: false });
  window.matchMedia = media => media === query.media ? query : native(media);
  const style = document.getElementById('stage-style');
  const css = style.textContent;
  function apply(reduced) {
    if (query.matches === reduced) return;
    query.matches = reduced;
    style.textContent = reduced
      ? css.replace(/\\(prefers-reduced-motion:\\s*reduce\\)/g, '(min-width: 0px)')
           .replace(/\\(prefers-reduced-motion:\\s*no-preference\\)/g, '(max-width: 0px)')
      : css;
    query.dispatchEvent(Object.assign(new Event('change'), { matches: reduced, media: query.media }));
    // 入场动画可能已在运行，切换偏好后直接落在终态，不重建已编辑的表单。
    if (reduced) {
      for (const animation of document.getAnimations?.() ?? []) {
        if (animation.playbackRate && Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
      }
    }
  }
  apply(initial);
  addEventListener('message', ({ source, data }) => {
    if (source === parent && data?.type === 'vault:motion' && typeof data.reduced === 'boolean') apply(data.reduced);
  });
}

function waitForLayout(target) {
  // 隐藏的预览可能跨过多帧仍然是零宽。用尺寸变化唤醒，只在首次有效布局时挂载。
  return new Promise(resolve => {
    const viewport = document.documentElement;
    const ready = () => viewport.clientWidth && viewport.clientHeight && target.clientWidth;
    // 能测量时直接启动，屏外 iframe 可能要等到滚入视口才收到第一帧绘制回调。
    if (ready()) return resolve();
    let scheduled = false;
    const observer = new ResizeObserver(() => {
      if (!ready() || scheduled) return;
      scheduled = true;
      // 挂载函数可能创建自己的尺寸观察器，留到下一帧，避免在同一轮布局中互相唤醒。
      requestAnimationFrame(() => {
        scheduled = false;
        if (!ready()) return;
        observer.disconnect();
        resolve();
      });
    });
    observer.observe(viewport);
    if (target !== viewport) observer.observe(target);
  });
}

async function mountPreview(id, selector, run, options, render) {
  const root = document.querySelector(selector);
  if (!root) throw new Error('找不到演示元素 ' + selector);
  // 只有依赖组件宽度计算轨迹的示例才等根节点。其余示例可能在挂载后才生成内容。
  const measured = id === 'blinds-swap' || id === 'connector-beam';
  await waitForLayout(measured ? root : document.documentElement);
  const controller = render(root, options, run, { id, selector });
  if (controller?.destroy) {
    // 浏览器把整页暂存以便后退时，需要保留原来的交互状态。
    addEventListener('pagehide', event => {
      if (!event.persisted) controller.destroy();
    });
  }
  return controller;
}

function prepareStage(id, cue) {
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
    if (event.source !== parent) return;
    if (event.data === 'vault:pause' || event.data === 'vault:resume') {
      const paused = event.data === 'vault:pause';
      document.documentElement.toggleAttribute('data-paused', paused);
      dispatchEvent(new CustomEvent('vault:visibility', { detail: { paused } }));
      return;
    }
    if (event.data === 'vault:cue' && cue) {
      document.querySelector(cue)?.click();
      return;
    }
    if (event.data !== 'vault:scroll') return;
    const node = targets[id] ? document.querySelector(targets[id]) : document.scrollingElement;
    if (!node) return;
    const horizontal = id === 'scroll-edge-fade';
    const size = horizontal ? node.clientWidth : node.clientHeight;
    if (!size) return;
    const max = (horizontal ? node.scrollWidth : node.scrollHeight) - size;
    const from = horizontal ? node.scrollLeft : node.scrollTop;
    // 页码、连按和翻过半页的判断归书页按钮。只有不支持循环的参考版需要在末尾回卷。
    if (id === 'scroll-page-turn') {
      const next = document.querySelector('[data-pt-next]');
      if (next && (next.hasAttribute('data-pt-cycle') || from < max - 2)) return next.click();
    }
    const to = from >= max - 2 ? 0 : Math.min(max, from + size * 0.7);
    node.scrollTo({
      [horizontal ? 'left' : 'top']: to,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  });
}
`,L=`// 只有参考脚本及复用它的适配器会载入本文件。
// 预览只执行本地动作。输入框的回车与点按走同一条路径，不提交表单或放宽沙箱权限。
function activateOnEnter(button, signal) {
  button.form.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || event.defaultPrevented) return;
    if (!(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    if (!event.repeat) button.click();
  }, { signal });
}

function localAction(button, action, signal) {
  button.type = 'button';
  activateOnEnter(button, signal);
  button.addEventListener('click', () => {
    if (button.form.noValidate || button.form.reportValidity()) action();
  }, { signal });
}

function mountDeck(root, run, options) {
  // 把交互按钮留在原位，只让牌面移动。键盘焦点和点击范围不会跟着透明卡片移走。
  const button = root.querySelector('button.deck-top');
  const front = document.createElement('div');
  front.className = button.className;
  front.setAttribute('aria-hidden', 'true');
  button.replaceChildren();
  button.className = 'deck-toggle';
  button.before(front);

  function labelCard(card, title, hint) {
    const heading = document.createElement('strong');
    heading.textContent = title;
    card.replaceChildren(heading, hint);
    return title + '，' + hint;
  }
  const first = labelCard(front, '01 · 清晨', '点按看下一张');
  const second = labelCard(root.querySelector('.deck-mid'), '02 · 黄昏', '点按放回上一张');

  // 映射整段滑杆，避免窄屏上的多个值被截成同一个滑出距离。
  const maxOffset = 200;
  root.style.setProperty('--deck-ratio', Math.min(1, options.offset / maxOffset));
  run(root, options);
  const describe = () => {
    button.setAttribute('aria-label', root.classList.contains('is-shuffling') ? second : first);
  };
  root.addEventListener('click', describe);
  describe();
}

function mountAuth(root, options, run) {
  const find = selector => root.querySelector(selector);
  run(root, options);
  const status = document.createElement('small');
  status.setAttribute('role', 'status');
  root.append(status);
  const syncMode = () => {
    find('.atm-extra').inert = root.dataset.mode !== 'signup';
    status.textContent = '仅供体验，请使用示例信息';
  };
  root.addEventListener('click', event => {
    if (event.target.closest('[data-auth-mode]')) syncMode();
  });
  syncMode();
  localAction(find('[data-auth-submit]'), () => {
    status.textContent = root.dataset.mode === 'signup' ? '已模拟注册，未创建账号' : '已模拟登录，未发送信息';
  });
}

function exampleButton(label, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'example-action';
  button.textContent = label;
  button.addEventListener('click', onClick);
  document.body.append(button);
  return button;
}

// 三种进度展示共用同一组模拟回报。用户已点按时不再补发首次进度。
function mountProgress(update) {
  const steps = [48, 78, 100, 0];
  let count = 0;
  const advance = () => update(steps[count++ % steps.length]);
  const button = exampleButton('切换进度', advance);
  const start = requestAnimationFrame(() => {
    if (!count) advance();
  });
  return {
    destroy() {
      cancelAnimationFrame(start);
      button.removeEventListener('click', advance);
      button.remove();
    },
  };
}

function mountChart(root, options, run, label) {
  const values = { week: [38, 52, 44, 66, 58, 72, 60], last: [62, 48, 70, 40, 56, 36, 50] };
  const graph = run(root, options);
  const buttons = document.querySelectorAll('[data-range]');
  label?.('week', values.week);
  for (const button of buttons) {
    button.onclick = () => {
      const key = button.dataset.range;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      label?.(key, values[key]);
      graph.set(values[key]);
    };
  }
  return {
    destroy() {
      buttons.forEach(button => { button.onclick = null; });
      graph.destroy();
    },
  };
}

function mountReference(root, options, run, { id, selector }) {
  const find = (query) => document.querySelector(query);
  const all = (query) => [...document.querySelectorAll(query)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
      const button = exampleButton('下一页 →', () => run(() => {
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
      return mountProgress(value => {
        if (id === 'progress') {
          run(root, value, options);
          find('#upload-note').textContent = '模拟上传 · ' + value + '%';
        } else if (id === 'progress-ring') ctl.set(value);
        else ctl.setValue(value);
      });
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
      localAction(root, () => {
        const empty = !find('#password').value;
        find('#password').setAttribute('aria-invalid', String(empty));
        find('#password-error').textContent = empty ? '示例校验 · 请填写内容' : '示例校验通过';
        if (empty) run(root, options);
      });
      return;
    case 'crossfade':
    case 'blinds-swap': {
      const ctl = run(root, options);
      if (!ctl) throw new Error('无法初始化轮播 ' + id);
      find(id === 'crossfade' ? '#next-photo' : '#poster-next').onclick = () => ctl.next();
      return;
    }
    case 'loading-button': {
      find('#email').value = 'demo@example.com';
      const ctl = run(root, options);
      localAction(root, () => ctl.run(() => pause(1050)));
      return;
    }
    case 'theme-circle-reveal':
      return run(root, root.querySelector('button'), options);
    case 'toast-stack': {
      const stack = run(root, options);
      let n = 0;
      const add = () => stack.push(['已保存草稿', '已添加书签', '已更新封面'][n++ % 3]);
      add();
      exampleButton('添加通知', add);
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
    case 'card-deck-shuffle':
      return mountDeck(root, run, options);
    case 'expanding-search':
      activateOnEnter(find('.es-toggle'));
      break;
    case 'auth-tab-morph':
      return mountAuth(root, options, run);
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
      localAction(find('.chat-composer button'), () => {
        append(input.value.trim() || '新的演示消息');
        input.value = '';
      });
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
    case 'line-morph':
      return mountChart(root, options, run);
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
      exampleButton('换一组示例数字', () => ctl.fill(String(Math.floor(Math.random() * 900000) + 100000)));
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
      exampleButton('切换数字', flip);
      flip();
      return;
    }
  }
  return run(root, options);
}
`,M={stageCss:C,stageJs:z,referenceJs:L};class $ extends HTMLElement{sample;frames=[];pending;visible=!1;redraw=0;timeout=0;listeners=new AbortController;motion=matchMedia("(prefers-reduced-motion: reduce)");get compact(){return this.hasAttribute("compact")}get canvas(){return this.querySelector(".motion-canvas")}get form(){return this.querySelector("form")}get views(){return this.querySelector(".motion-views")}get cue(){return this.querySelector("[data-cue]")}get active(){return this.visible&&!document.hidden}get slow(){return this.hasAttribute("data-paired")&&!this.motion.matches&&!!this.querySelector("[data-slower][aria-pressed=true]")}observer=new IntersectionObserver(t=>{const e=this.visible;for(const{target:n,intersectionRatio:r}of t)n===this.canvas?this.visible=r>0:n.toggleAttribute("data-in-view",r>0);this.visible!==e?this.sync():this.watchStartup()},{threshold:[0,.001]});connectedCallback(){this.listeners=new AbortController;const{signal:t}=this.listeners;if(!this.compact){const e=new URL(location.href),n=e.searchParams.get("view");(n==="pair"||n==="reference")&&this.selectEdition(n,!e.hash||e.hash==="#compare")}this.observer.observe(this.canvas),this.addEventListener("click",e=>{const n=e.target.closest("button");if(!n)return;const r=n.dataset.edition;if(r&&n.getAttribute("aria-pressed")!=="true"){this.selectEdition(r);const a=new URL(location.href);r==="improved"?a.searchParams.delete("view"):a.searchParams.set("view",r),a.hash==="#compare"&&r!=="pair"&&(a.hash=""),history.replaceState(history.state,"",a),this.play()}n.hasAttribute("data-replay")&&this.play(),n.hasAttribute("data-scroll")&&this.send("vault:scroll"),n.hasAttribute("data-cue")&&this.send("vault:cue"),n.hasAttribute("data-slower")&&(n.setAttribute("aria-pressed",String(n.getAttribute("aria-pressed")!=="true")),this.play()),n.hasAttribute("data-reset")&&(this.form?.reset(),this.querySelector("[data-slower]")?.setAttribute("aria-pressed","false"),this.play())},{signal:t}),this.form?.addEventListener("input",()=>{this.updateLabels(),clearTimeout(this.redraw),this.redraw=window.setTimeout(()=>this.play(),95)},{signal:t}),this.motion.addEventListener("change",()=>{if(!this.sample||!A(this.dataset.effect,this.sample))return void this.play();this.updateLabels();for(const e of this.frames)this.syncMotion(e)},{signal:t}),document.addEventListener("visibilitychange",()=>this.sync(),{signal:t})}disconnectedCallback(){this.listeners.abort(),this.observer.disconnect(),this.visible=!1,this.stop()}receive=t=>{const e=this.frames.find(n=>t.source===n.contentWindow);if(e){if(t.data==="vault:error")return this.fail();t.data==="vault:ready"&&(e.dataset.ready="true",e.removeAttribute("aria-busy"),this.observer.unobserve(e),this.syncMotion(e),this.frames.every(n=>n.dataset.ready)?(this.setState("ready"),this.active||this.send("vault:pause")):this.watchStartup())}};syncMotion(t){t.dataset.ready&&t.contentWindow?.postMessage({type:"vault:motion",reduced:this.motion.matches},"*")}setState(t){this.dataset.state=t;const e=t==="loading"||t==="playing"&&this.frames.length===1;this.canvas.setAttribute("aria-busy",String(e)),this.querySelectorAll("[data-scroll],[data-cue]").forEach(n=>{n.disabled=t!=="ready"}),this.querySelector("[data-message]").textContent=t==="error"?"未能载入演示，点「重播」重试":e?"载入演示…":"",this.watchStartup()}watchStartup(){clearTimeout(this.timeout);const t=this.frames.some(e=>!e.dataset.ready&&e.hasAttribute("data-in-view"));this.active&&(this.dataset.state==="loading"||t)&&(this.timeout=window.setTimeout(()=>this.fail(),12e3))}selectEdition(t,e=!0){const n=this.querySelectorAll("[data-edition]");if(n.length){for(const r of n)r.setAttribute("aria-pressed",String(r.dataset.edition===t));this.toggleAttribute("data-paired",t==="pair"),e&&t==="pair"&&matchMedia("(max-width: 760px)").matches&&this.querySelector(".motion-display")?.scrollIntoView({block:"start",behavior:"instant"}),this.querySelectorAll("[data-reference-only]").forEach(r=>{r.disabled=t==="improved"})}}send(t){if(this.dataset.state==="ready")for(const e of this.frames)e.contentWindow?.postMessage(t,"*")}sync(){if(!this.active&&this.compact)return this.stop();if(this.active&&this.dataset.state!=="error"&&!this.frames.length&&!this.pending)return void this.play();this.watchStartup(),this.send(this.active?"vault:resume":"vault:pause")}updateLabels(){const t=this.slow;this.querySelectorAll("input[type=range]").forEach(e=>{const n=e.closest("label")?.querySelector("output"),r=e.dataset.unit??"",a=x(e.valueAsNumber,r,t)+r;n&&(n.value=a),e.setAttribute("aria-valuetext",a)})}stop(){clearTimeout(this.redraw),window.removeEventListener("message",this.receive),this.pending?.abort(),this.pending=void 0,this.clearFrames(),this.compact&&(this.sample=void 0),this.setState("idle")}clearFrames(){for(const t of this.frames)this.observer.unobserve(t);this.frames=[],this.views.replaceChildren()}fail(){this.stop(),this.setState("error")}async play(){if(clearTimeout(this.redraw),this.compact&&!this.active)return;this.motion.matches&&this.querySelector("[data-slower]")?.setAttribute("aria-pressed","false"),this.compact||this.updateLabels();const t=this.dataset.effect;if(!this.sample){if(this.pending)return;this.setState("loading");const e=new AbortController;this.pending=e;try{const n=await fetch(E("/previews/"+encodeURIComponent(t)+".json"),{signal:e.signal});if(!n.ok)throw new Error("预览文件不可用");const r=await n.json();if(e.signal.aborted)return;this.sample=r,this.pending=void 0}catch{e.signal.aborted||this.fail();return}}this.show(t,this.sample)}show(t,e){const n=this.hasAttribute("data-paired"),r=this.querySelector("[data-edition][aria-pressed=true]")?.dataset.edition,a={values:new FormData(this.form??void 0),reduced:this.motion.matches,slow:this.slow,cue:n?this.cue?.dataset.cue:void 0},h=n?["reference","improved"]:[r];this.clearFrames(),this.frames=h.map(s=>{const c=s==="reference",i=document.createElement("iframe");i.sandbox.add("allow-scripts"),i.referrerPolicy="no-referrer",i.setAttribute("aria-busy","true");const l=c?"参考版":"改进版";return i.title=this.dataset.title+" · "+(n?l:"交互预览"),i.srcdoc=q(t,e,{...a,reference:c},M),i}),window.addEventListener("message",this.receive),this.setState("playing"),this.views.replaceChildren(...this.frames.map(s=>{if(!n)return s;const c=document.createElement("div");return c.className="motion-view",c.append(s.title,s),c}));for(const s of this.frames)this.observer.observe(s)}}customElements.define("motion-preview",$);
