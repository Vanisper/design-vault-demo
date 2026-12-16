(() => {
  const byId = id => document.getElementById(id);
  const modes = document.querySelectorAll('button[data-mode]');
  const rows = new Map([...document.querySelectorAll('[data-job]')].map(row => [
    row.dataset.job,
    { name: row.querySelector('.name').textContent, bar: row.querySelector('progress'), state: row.querySelector('.state') }
  ]));
  const queue = new BackupQueue([...rows.keys()]);
  const task = byId('task');
  const primary = byId('primary');
  const details = byId('details');
  const fail = byId('fail');
  const summary = byId('summary');
  const tips = {
    button: '开始备份后，去看另一个相簿。进度留在原按钮上，离开后就找不到了。',
    strip: byId('tip').textContent,
    center: '对照每张照片的结果。重试时，已经完成的照片会一直留在原位。'
  };
  const states = { idle: '待备份', waiting: '等待中', done: '已完成', failed: '失败', cancelled: '已取消' };
  let expanded = false;
  let timer;
  let lastTick;

  function renderLayout() {
    const mode = document.body.dataset.mode;
    const inButton = mode === 'button';
    task.hidden = inButton && byId('album').hidden;
    summary.hidden = inButton;
    byId('progress').hidden = inButton;
    byId('files').hidden = mode !== 'center' && !(mode === 'strip' && expanded);
    details.hidden = mode !== 'strip';
    details.setAttribute('aria-expanded', String(expanded));
    details.textContent = expanded ? '收起明细' : '展开明细';
    renderProgress();
  }

  function setText(label, text) {
    if (label.textContent !== text) label.textContent = text;
  }

  function renderProgress() {
    const { phase, items, percent } = queue;
    const mode = document.body.dataset.mode;
    const inButton = mode === 'button';
    const done = items.filter(item => item.state === 'done').length;
    const remaining = items.length - done;
    const active = items.find(item => item.state === 'running');
    const failed = items.filter(item => item.state === 'failed');
    const errors = failed.map(item => rows.get(item.id).name + '失败').join('、');
    const message = {
      idle: items.length + ' 张照片待备份',
      running: '正在备份「' + (active ? rows.get(active.id).name : '') + '」',
      paused: '已暂停',
      complete: '全部备份完成',
      failed: '已完成 ' + done + ' 张',
      cancelled: '已取消，保留已完成的 ' + done + ' 张'
    }[phase];
    const description = errors ? message + ' · ' + errors : message;
    if (task.dataset.phase !== phase) task.dataset.phase = phase;
    // 百分比交给原生进度条，读屏只在文件或状态改变时播报。
    setText(summary, description);
    byId('progress').value = percent;
    byId('cancel').hidden = !active;
    fail.disabled = phase !== 'idle';
    primary.disabled = phase === 'complete';
    primary.style.setProperty('--progress', percent + '%');
    const action = {
      idle: '开始备份', running: '暂停', paused: '继续', complete: '备份完成',
      failed: '重试 ' + remaining + ' 项', cancelled: '重做未完成的 ' + remaining + ' 项'
    }[phase];
    setText(primary, inButton && active ? action + ' · ' + percent + '%' : action);
    for (const item of items) {
      const row = rows.get(item.id);
      if (row.bar.value !== item.percent) row.bar.value = item.percent;
      setText(row.state, item.state === 'running'
        ? (phase === 'paused' ? '已暂停 ' : '备份中 ') + item.percent + '%'
        : states[item.state]);
    }
  }

  function accountElapsed() {
    const now = performance.now();
    queue.advance(now - lastTick);
    lastTick = now;
  }

  function tick() {
    accountElapsed();
    if (queue.phase !== 'running') clearInterval(timer);
    renderProgress();
  }

  function syncClock() {
    clearInterval(timer);
    if (queue.phase === 'running') {
      lastTick = performance.now();
      timer = setInterval(tick, 100);
    }
    renderLayout();
  }

  primary.addEventListener('click', () => {
    switch (queue.phase) {
      case 'idle': queue.start(fail.checked ? 'bay' : null); break;
      case 'running': accountElapsed(); queue.pause(); break;
      case 'paused': queue.resume(); break;
      case 'failed':
      case 'cancelled': queue.retry(); break;
    }
    syncClock();
  });
  byId('cancel').addEventListener('click', () => {
    if (queue.phase === 'running') accountElapsed();
    queue.cancel();
    syncClock();
    primary.focus();
  });
  details.addEventListener('click', () => {
    expanded = !expanded;
    renderLayout();
  });
  for (const button of modes) {
    button.addEventListener('click', () => {
      document.body.dataset.mode = button.dataset.mode;
      for (const other of modes) other.setAttribute('aria-pressed', String(button === other));
      byId('tip').textContent = tips[button.dataset.mode];
      renderLayout();
    });
  }

  function showLibrary(open) {
    byId('album').hidden = open;
    byId('library').hidden = !open;
  }
  byId('leave').addEventListener('click', () => {
    showLibrary(true);
    renderLayout();
    byId('back').focus();
  });
  byId('back').addEventListener('click', () => {
    showLibrary(false);
    renderLayout();
    byId('leave').focus();
  });
  byId('reset').addEventListener('click', () => {
    queue.reset();
    expanded = false;
    fail.checked = fail.defaultChecked;
    showLibrary(false);
    syncClock();
  });
  window.addEventListener('pagehide', () => clearInterval(timer));
  window.addEventListener('pageshow', event => {
    if (event.persisted && queue.phase === 'running') {
      accountElapsed();
      syncClock();
    }
  });
  summary.setAttribute('role', 'status');
  renderLayout();
})();
