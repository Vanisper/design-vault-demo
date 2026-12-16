(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const focus = element => element.focus({ preventScroll: true });
  const phone = byId('phone');
  const header = byId('appHeader');
  const scroller = byId('scroller');
  const feed = byId('feedList');
  const largeTitle = byId('largeTitle');
  const stateLabel = byId('stateVal');
  const positionLabel = byId('posVal');
  const modeButtons = [...document.querySelectorAll('.mode-btn')];
  const tabs = [...document.querySelectorAll('.seg-tab')];
  const tracks = [
    { short: '安福路清晨声景', title: '安福路清晨声景与骑楼光影', detail: '梧桐街区 · 预计步行 14 分钟', progress: 42 },
    { short: '苏州河红砖拱廊', title: '苏州河畔红砖弧廊与旧码头故事', detail: '滨河路线 · 预计步行 18 分钟', progress: 68 },
    { short: '巨鹿路爵士夜行', title: '巨鹿路黑胶与夜间独立空间漫步', detail: '夜游片区 · 预计步行 11 分钟', progress: 86 },
  ];

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionToggle = byId('reduceMotion');
  const reduced = () => motion.matches || motionToggle.checked;
  const scrollBehavior = () => reduced() ? 'auto' : 'smooth';
  const scrollY = () => Math.max(0, scroller.scrollTop);

  let mode = phone.dataset.mode;
  let activeTab = tabs[0];
  let searchOrigin = null;
  const capsule = { track: 0, playing: true, openedAt: null };
  let visibility;
  let scrollFrame = 0;
  let toastTimer;
  let stickyStart = 0;

  function toast(message) {
    const element = byId('miniToast');
    element.textContent = message;
    element.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove('is-show'), 1800);
  }

  function setPanel(panel, open) {
    panel.inert = !open;
    panel.setAttribute('aria-hidden', String(!open));
    for (const element of panel.querySelectorAll('button, input')) {
      element.tabIndex = open ? 0 : -1;
    }
  }

  // 胶囊只在展开时记录位置。主动切换模式时，焦点仍留在模式按钮上。
  const capsuleButton = byId('capsuleTrigger');
  const sheet = byId('capsuleSheet');
  function renderTrack() {
    const track = tracks[capsule.track];
    byId('capsuleShortTitle').textContent = track.short;
    byId('capsuleShortState').textContent = capsule.playing ? '播放中' : '已暂停';
    byId('capsuleDot').classList.toggle('is-paused', !capsule.playing);
    byId('capsuleKicker').textContent = `街区语音导览 · 第 ${capsule.track + 1} / ${tracks.length} 站`;
    byId('capsuleFullTitle').textContent = track.title;
    byId('capsuleSubtitle').textContent = track.detail;
    byId('capsulePlayBtn').textContent = capsule.playing ? '暂停导览' : '继续播放';
    byId('capsuleProgressFill').style.transform = `scaleX(${track.progress / 100})`;
  }

  function setCapsule(open, returnFocus = false) {
    if (!open && (returnFocus || sheet.contains(document.activeElement))) focus(capsuleButton);
    capsule.openedAt = open ? scrollY() : null;
    phone.classList.toggle('is-capsule-open', open);
    capsuleButton.setAttribute('aria-expanded', String(open));
    setPanel(sheet, open);
    if (open) focus(byId('capsulePlayBtn'));
  }

  capsuleButton.addEventListener('click', () => {
    setCapsule(capsule.openedAt === null);
    paint();
  });
  byId('capsulePlayBtn').addEventListener('click', () => {
    capsule.playing = !capsule.playing;
    renderTrack();
    paint();
  });
  byId('capsuleNextBtn').addEventListener('click', () => {
    capsule.track = (capsule.track + 1) % tracks.length;
    capsule.playing = true;
    renderTrack();
    paint();
  });
  function closeCapsule() {
    setCapsule(false, true);
    paint();
  }
  byId('capsuleCloseBtn').addEventListener('click', closeCapsule);
  // 遮罩只负责视觉，滑动仍由列表处理。点到浮层外时，不连带激活下方按钮。
  phone.addEventListener('click', event => {
    if (capsule.openedAt === null || sheet.contains(event.target) || capsuleButton.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    closeCapsule();
  }, true);

  const searchButton = byId('searchToggleBtn');
  const searchInput = byId('searchInput');
  const suggestBar = byId('searchSuggestBar');
  const resultCount = byId('resultCount');
  const segmentBar = byId('segStickyWrap');
  const tabTrack = byId('segTrack');
  const favorites = [...feed.querySelectorAll('.fav-btn')].map(button => ({
    button, pressed: button.getAttribute('aria-pressed'),
  }));
  const cards = [...feed.querySelectorAll('.place-card')].map(card => ({
    card,
    text: `${card.dataset.search || ''} ${card.textContent}`.toLowerCase(),
  }));

  function applyFilter() {
    const query = searchInput.value.trim().toLowerCase();
    const category = activeTab.dataset.cat;
    let visible = 0;
    for (const { card, text } of cards) {
      card.hidden = (category !== 'all' && category !== card.dataset.cat) || !text.includes(query);
      if (!card.hidden) visible++;
    }
    resultCount.textContent = String(visible);
    byId('searchClearBtn').classList.toggle('is-visible', !!searchInput.value);
    byId('clearFilterLink').classList.toggle('is-visible', category !== 'all' || !!query);
    byId('emptyState').classList.toggle('is-visible', !visible);
    if (!visible) {
      byId('emptyText').textContent = query
        ? `没有找到与「${searchInput.value.trim()}」相关的空间，试试其他热词或清空筛选。`
        : '当前分类下暂无匹配结果。';
    }
  }

  function edgeFade() {
    const shell = byId('segScrollShell');
    shell.classList.toggle('has-left', tabTrack.scrollLeft > 4);
    shell.classList.toggle('has-right', tabTrack.scrollLeft + tabTrack.clientWidth < tabTrack.scrollWidth - 4);
  }

  function positionIndicator() {
    const indicator = byId('segIndicator');
    const x = activeTab.offsetLeft;
    const width = activeTab.offsetWidth;
    const left = Math.max(x + width - tabTrack.clientWidth, Math.min(x, tabTrack.scrollLeft));
    tabTrack.scrollTo({ left, behavior: scrollBehavior() });
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translate3d(${x}px, 0, 0)`;
    edgeFade();
  }

  function setCategory(tab) {
    activeTab = tab;
    for (const item of tabs) {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    }
    positionIndicator();
    applyFilter();
  }

  function selectCategory(tab) {
    setCategory(tab);
    if (mode === 'segmented' && scrollY() > stickyStart + 8) {
      scroller.scrollTo({ top: stickyStart, behavior: scrollBehavior() });
    }
    paint();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectCategory(tab));
    tab.addEventListener('keydown', event => {
      const destination = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      selectCategory(tabs[destination]);
      focus(activeTab);
    });
  });
  tabTrack.addEventListener('scroll', edgeFade, { passive: true });

  // 搜索期间使用临时分类，退出时以进入前的模式、分类和位置为准。
  function setSearchPanel(open) {
    byId('backBtn').inert = searchButton.inert = open;
    if (!open && (byId('searchLayer').contains(document.activeElement) || suggestBar.contains(document.activeElement))) {
      focus(searchButton);
    }
    phone.classList.toggle('is-search-open', open);
    searchButton.setAttribute('aria-expanded', String(open));
    setPanel(byId('searchLayer'), open);
    setPanel(suggestBar, open);
  }

  function search(value) {
    if (searchInput.value !== value) searchInput.value = value;
    applyFilter();
    scroller.scrollTop = value.trim() ? Math.max(0, stickyStart - suggestBar.offsetHeight) : 0;
    paint();
  }

  function cancelSearch() {
    showMode(searchOrigin.mode);
    focus(searchButton);
  }

  searchButton.addEventListener('click', () => {
    const origin = readingPosition();
    if (mode !== 'search') showMode('search');
    searchOrigin = origin;
    setSearchPanel(true);
    setCategory(tabs[0]);
    scroller.scrollTop = 0;
    measureStickyStart();
    paint();
    focus(searchInput);
  });
  searchInput.addEventListener('input', () => search(searchInput.value));
  byId('searchCancelBtn').addEventListener('click', cancelSearch);
  byId('searchClearBtn').addEventListener('click', () => {
    search('');
    focus(searchInput);
  });
  for (const chip of suggestBar.querySelectorAll('.suggest-chip')) {
    chip.addEventListener('click', () => {
      search(chip.dataset.keyword);
      focus(searchInput);
    });
  }
  function clearFilters() {
    searchInput.value = '';
    setCategory(tabs[0]);
    scroller.scrollTop = 0;
    focus(searchOrigin ? searchInput : activeTab);
    toast(`已恢复全部 ${cards.length} 处空间`);
    paint();
  }
  byId('clearFilterLink').addEventListener('click', clearFilters);
  byId('emptyResetBtn').addEventListener('click', clearFilters);

  // 每种模式只更新自身的视觉与状态说明。滚动方向仅在隐藏模式下累计。
  const modes = {
    glass(y) {
      const { progress, solid, opacity, blur } = HeaderMotion.glass(y, reduced());
      phone.classList.toggle('is-glass-solid', solid);
      phone.style.setProperty('--glass-alpha', String(opacity));
      phone.style.setProperty('--glass-blur', `${blur}px`);
      if (y <= 4) return '透明覆图 · 亮色反白';
      return solid ? '毛玻璃吸顶 · 墨色反色' : `渐进毛玻璃 ${Math.round(progress * 100)}%`;
    },
    hide(y) {
      visibility = HeaderMotion.visibility(visibility, y, reduced());
      header.classList.toggle('is-hidden', visibility.hidden);
      if (reduced()) return '常驻展开（减少动态）';
      if (visibility.hidden) return '下滑已隐藏 · 释放阅读区';
      return y > 8 ? '上滑回弹展开 · 毛玻璃' : '顶部安全区 · 固定展开';
    },
    collapse(y) {
      const { progress, collapsed } = HeaderMotion.collapse(y, reduced());
      phone.classList.toggle('is-collapsed', collapsed);
      largeTitle.style.opacity = String(1 - progress);
      largeTitle.style.transform = reduced() ? 'none'
        : `translate3d(0, ${-progress * 10}px, 0) scale(${1 - progress * 0.08})`;
      if (collapsed) return '大标题已折叠至顶栏';
      return y <= 2 ? '首屏大标题展开' : `折叠收敛中 ${Math.round(progress * 100)}%`;
    },
    capsule(y) {
      if (capsule.openedAt !== null && Math.abs(y - capsule.openedAt) > 28) setCapsule(false);
      if (capsule.openedAt !== null) return '胶囊已展开 · 可控导览卡';
      return `胶囊常驻 · ${capsule.playing ? '导览播放中' : '导览已暂停'}`;
    },
    search() {
      if (!searchOrigin) return '紧凑顶栏 · 点右上角展开搜索';
      const query = searchInput.value.trim();
      return query ? `筛选「${query}」· 命中 ${resultCount.textContent} 项` : '搜索栏已展开 · 等待输入';
    },
    segmented(y) {
      const stuck = y >= stickyStart - 1;
      phone.classList.toggle('is-seg-stuck', stuck);
      return `${stuck ? '分段已吸顶' : '分段随流'} · 当前「${activeTab.textContent}」`;
    },
  };

  function paint() {
    const y = scrollY();
    positionLabel.textContent = `${Math.round(y)}px`;
    const status = modes[mode](y);
    if (status !== stateLabel.textContent) stateLabel.textContent = status;
    const frosted = mode !== 'glass' && (y > 8 || !!searchOrigin) && !phone.classList.contains('is-seg-stuck');
    header.classList.toggle('is-frosted', frosted);
  }

  function measureStickyStart() {
    stickyStart = Math.max(0, byId('standardIntro').offsetHeight - header.offsetTop - header.offsetHeight);
  }

  function listStart() {
    const sticky = mode === 'segmented' ? segmentBar.offsetHeight : 0;
    return Math.max(1, feed.offsetTop - header.offsetTop - header.offsetHeight - sticky);
  }

  function readingPosition() {
    return { mode, tab: activeTab, start: listStart(), y: scrollY() };
  }

  function showMode(next, previous = searchOrigin ?? readingPosition()) {
    if (searchOrigin) {
      searchOrigin = null;
      searchInput.value = '';
      setSearchPanel(false);
    }
    if (capsule.openedAt !== null) setCapsule(false);
    visibility = undefined;
    header.classList.remove('is-hidden');
    phone.classList.remove('is-glass-solid', 'is-collapsed', 'is-seg-stuck');
    largeTitle.style.opacity = '';
    largeTitle.style.transform = '';
    mode = next;
    phone.dataset.mode = mode;
    for (const button of modeButtons) {
      const selected = button.dataset.mode === mode;
      button.setAttribute('aria-pressed', String(selected));
      if (selected) {
        byId('guideBadge').textContent = '操作引导 · ' + button.querySelector('.mode-num').textContent;
        byId('guideText').textContent = button.dataset.guide;
      }
    }
    setCategory(previous.tab);
    measureStickyStart();
    scroller.scrollTop = HeaderMotion.restoreY(previous, listStart());
    paint();
  }

  modeButtons.forEach(button => button.addEventListener('click', () => {
    if (mode !== button.dataset.mode) showMode(button.dataset.mode);
  }));
  byId('guideToggle').addEventListener('click', event => {
    const expanded = byId('guideCard').classList.toggle('is-expanded');
    event.currentTarget.setAttribute('aria-expanded', String(expanded));
  });
  byId('resetBtn').addEventListener('click', () => {
    capsule.playing = true;
    capsule.track = 0;
    for (const { button, pressed } of favorites) button.setAttribute('aria-pressed', pressed);
    renderTrack();
    showMode(mode, { tab: tabs[0], y: 0, start: 1 });
    toast('已重置当前模式与滚动位置');
  });
  byId('backBtn').addEventListener('click', () => {
    const atTop = scrollY() <= 4;
    scroller.scrollTo({ top: 0, behavior: scrollBehavior() });
    toast(atTop ? '已在列表首屏' : '已回到页面顶部');
  });
  feed.addEventListener('click', event => {
    const button = event.target.closest('.fav-btn');
    if (!button) return;
    const saved = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(saved));
    toast(saved ? '已加入漫游清单' : '已移出漫游清单');
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    if (searchOrigin) cancelSearch();
    else if (capsule.openedAt !== null) closeCapsule();
    else return;
    event.preventDefault();
  });

  function syncMotion() {
    byId('sysMotionNote').classList.toggle('is-visible', motion.matches);
    document.body.classList.toggle('reduced-motion', reduced());
    paint();
  }
  motion.addEventListener('change', syncMotion);
  motionToggle.addEventListener('change', syncMotion);
  scroller.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      paint();
    });
  }, { passive: true });

  window.addEventListener('resize', () => {
    positionIndicator();
    measureStickyStart();
    paint();
  });
  window.addEventListener('pagehide', () => {
    clearTimeout(toastTimer);
    byId('miniToast').classList.remove('is-show');
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
  });

  renderTrack();
  showMode(mode);
  syncMotion();
})();
