'use strict';

const get = id => document.getElementById(id);
const rows = new Map([...get('queue').querySelectorAll('.item')].map(row => [row.dataset.id, row]));
const list = new Playlist(rows.keys());
const dialog = document.querySelector('dialog');
const modes = document.querySelector('.modes');
const feedback = document.querySelector('.feedback');
const primary = id => rows.get(id).querySelector('.track button');
const nameOf = id => '《' + rows.get(id).querySelector('strong').textContent + '》';
const focus = el => el.focus({ preventScroll: true });
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => systemMotion.matches || get('reduce').checked;
const tips = {
  direct: ['直接移除', '点按或左滑《午夜渡轮》，再找回来。'],
  reveal: ['把滑动和执行分开', '左滑露出按钮，再点一次才移除。'],
  hold: ['按住才移除', '按住 0.75 秒。提前松开或移开手指可取消。'],
  confirm: ['改动前确认后果', '点「移除」看清歌名，也可以先取消。'],
};

let trigger = 'direct';
let recovery = 'undo';
let exposed;
let pointer;
let holdTarget;
let clock;
const requests = new Map();

function animate(element, frames, duration) {
  if (reduced() || !element.animate) return;
  element.animate(frames, { duration, easing: 'cubic-bezier(.22,.76,.27,1)' });
}

function syncMotion() {
  get('reduce').disabled = systemMotion.matches;
  get('reduce').checked = systemMotion.matches || get('reduce').defaultChecked;
  document.body.classList.toggle('reduced-motion', reduced());
  if (!reduced()) return;
  document.getAnimations().forEach(animation => animation.cancel());
  get('timer').hidden = true;
  if (clock) clock.animation = null;
}

function render() {
  const active = list.active;
  const seconds = active.reduce((sum, id) => sum + Number(rows.get(id).dataset.seconds), 0);
  get('info').textContent = active.length + ' 首 · ' + Math.floor(seconds / 60) + ' 分 ' + seconds % 60 + ' 秒';
  get('history').textContent = '已移除 (' + list.removed.length + ')';
  get('empty').hidden = active.length > 0 || recovery === 'inline';
  for (const [id, row] of rows) {
    const gone = list.hasRemoved(id);
    const open = exposed === id;
    row.hidden = gone && recovery !== 'inline';
    row.classList.toggle('removed', gone);
    row.classList.toggle('revealed', open);
    row.querySelector('.swipe').inert = !open;
    const action = primary(id);
    const label = { direct: '移除', reveal: open ? '收起' : '展开', hold: '按住', confirm: '移除' };
    action.textContent = gone ? '恢复' : label[trigger];
    action.setAttribute('aria-label', (gone ? '恢复' : trigger === 'hold' ? '按住移除' : label[trigger]) + nameOf(id));
  }
}

function reflow(id) {
  const oldTop = new Map();
  for (const row of rows.values()) {
    if (!row.hidden) oldTop.set(row, row.getBoundingClientRect().top);
  }
  // 连续操作从当前可见位置过渡。先停掉旧的位移，再量最终布局。
  for (const row of rows.values()) row.getAnimations?.().forEach(animation => animation.cancel());
  exposed = null;
  render();
  for (const row of rows.values()) {
    if (row.hidden) continue;
    if (!oldTop.has(row)) {
      // 恢复的行应立即接收点按，避免手指点中正往下移的相邻曲目。
      animate(row, [{ opacity: .65, zIndex: 1 }, { opacity: 1, zIndex: 1 }], 230);
      continue;
    }
    const dy = oldTop.get(row) - row.getBoundingClientRect().top;
    if (dy) animate(row, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], 230);
    else if (row.dataset.id === id) animate(row, [{ opacity: .4 }, { opacity: 1 }], 150);
  }
  const turn = list.hasRemoved(id) ? 95 : -95;
  animate(document.querySelector('.record'), [{ transform: 'rotate(0)' }, { transform: 'rotate(' + turn + 'deg)' }], 460);
}

// 短提示只影响入口。即便计时结束，记录仍可从“已移除”独立恢复。
function syncClock() {
  if (!clock) return;
  const hovering = matchMedia('(hover:hover)').matches && feedback.matches(':hover');
  const paused = document.hidden || dialog.open || hovering || feedback.matches(':focus-within');
  if (paused && clock.id !== null) {
    clearTimeout(clock.id);
    clock.left -= performance.now() - clock.start;
    clock.id = null;
    clock.animation?.pause();
  } else if (!paused && clock.id === null) {
    clock.start = performance.now();
    clock.id = setTimeout(() => report('可从「已移除」单独找回歌曲。'), clock.left);
    clock.animation?.play();
  }
}

function stopClock() {
  if (clock) {
    clearTimeout(clock.id);
    clock.animation?.cancel();
    clock = null;
  }
  get('timer').hidden = true;
}

function report(text, type = 'tip', id) {
  stopClock();
  feedback.dataset.type = type;
  get('status').textContent = text;
  const action = get('action');
  action.hidden = type === 'tip';
  action.textContent = type === 'failed' ? '重试' : '撤销';
  action.onclick = type === 'failed' ? () => remove(id) : type === 'undo' ? () => restore(id) : null;
  if (type !== 'undo') return;
  const timer = get('timer');
  timer.hidden = reduced();
  const duration = 8000;
  const animation = reduced() ? null : timer.animate?.(
    [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration, fill: 'forwards' });
  clock = { left: duration, id: null, animation };
  syncClock();
}

function restore(id) {
  if (!list.restore(id)) return;
  reflow(id);
  clearTimeout(requests.get(id));
  requests.delete(id);
  report(nameOf(id) + '已回到原位。');
  focus(primary(id));
}

function remove(id) {
  const visible = [...rows.keys()].filter(key => !rows.get(key).hidden);
  const index = visible.indexOf(id);
  const operation = list.remove(id);
  if (!operation) return;
  reflow(id);
  const next = recovery === 'inline' ? id : visible[index + 1] || visible[index - 1];
  focus(next ? primary(next) : get('history'));
  if (recovery === 'undo') report('已移除' + nameOf(id), 'undo', id);
  else report(nameOf(id) + '可在原行恢复。');

  if (!get('fail').checked) return;
  get('fail').checked = false;
  requests.set(id, setTimeout(() => {
    requests.delete(id);
    if (!list.rollback(operation)) return;
    reflow(id);
    if (dialog.open && get('confirm').hidden) renderHistory();
    report('保存失败，已放回' + nameOf(id), 'failed', id);
  }, 900));
}

function renderHistory() {
  get('records').replaceChildren();
  get('description').textContent = list.latest ? '选一首放回原位。刷新会清空记录。' : '还没有移除歌曲。';
  for (const id of list.removed) {
    const line = document.createElement('div');
    line.className = 'history-row';
    const button = document.createElement('button');
    button.textContent = '恢复';
    button.setAttribute('aria-label', '恢复' + nameOf(id));
    button.onclick = () => { dialog.close(); restore(id); };
    line.append(nameOf(id), button);
    get('records').append(line);
  }
}

function openDialog(id) {
  get('dialog-title').textContent = id ? '移除' + nameOf(id) + '？' : '已移除的歌曲';
  get('cancel').textContent = id ? '取消' : '关闭';
  get('confirm').hidden = !id;
  get('confirm').onclick = id ? () => { dialog.close(); remove(id); } : null;
  if (id) {
    focus(primary(id));
    get('records').replaceChildren();
    get('description').textContent = '只从这份歌单移除，曲库仍保留这首歌。';
  } else renderHistory();
  dialog.showModal();
  focus(get('cancel'));
  syncClock();
  animate(dialog, [{ opacity: .45, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], 160);
}

function activate(id) {
  if (list.hasRemoved(id)) return restore(id);
  if (trigger === 'direct') return remove(id);
  if (trigger !== 'reveal') return openDialog(id);
  exposed = exposed === id ? null : id;
  render();
  if (exposed) focus(rows.get(id).querySelector('.swipe'));
  else focus(primary(id));
}

function closeReveal() {
  if (!exposed) return;
  const id = exposed;
  exposed = null;
  if (rows.get(id).contains(document.activeElement)) focus(primary(id));
  render();
}

const holdMs = 750;
function holdProgress(now) {
  if (pointer?.kind !== 'hold') return;
  const { element, id, start } = pointer;
  if (now - start >= holdMs) {
    endGesture();
    remove(id);
    return;
  }
  if (!reduced()) element.style.setProperty('--progress', ((now - start) / holdMs) * 100 + '%');
  pointer.frame = requestAnimationFrame(holdProgress);
}

function begin(event, id, kind, element) {
  if (pointer || !event.isPrimary || event.button !== 0 || list.hasRemoved(id)) return;
  if (kind === 'hold' && trigger !== 'hold') return;
  if (kind === 'drag' && (event.target.closest('button') || trigger === 'hold')) return;
  pointer = { kind, id, element, key: event.pointerId, x: event.clientX, y: event.clientY,
    threshold: trigger === 'reveal' ? 42 : Math.min(element.clientWidth * .35, 120),
    dx: 0, locked: false, start: performance.now() };
  element.setPointerCapture(event.pointerId);
  if (kind === 'hold') {
    holdTarget = element;
    element.textContent = '按住中';
    element.classList.add('holding');
    pointer.frame = requestAnimationFrame(holdProgress);
  }
}

function move(event) {
  if (!pointer || event.pointerId !== pointer.key) return;
  const p = pointer;
  const dx = p.x - event.clientX;
  const dy = p.y - event.clientY;
  if (p.kind === 'hold') {
    if (Math.hypot(dx, dy) > 12) endGesture(event);
    return;
  }
  if (!p.locked) {
    const axis = Playlist.gesture(dx, dy);
    if (axis === 'pending') return;
    if (axis === 'cancel') return endGesture();
    p.locked = true;
  }
  p.dx = Math.max(0, Math.min(dx, p.threshold + 28));
  const row = rows.get(p.id);
  row.classList.toggle('ready', p.dx >= p.threshold);
  p.element.style.transform = 'translateX(-' + p.dx + 'px)';
}

function endGesture(event, accept = false) {
  if (!pointer || (event && pointer.key !== event.pointerId)) return;
  const { key, kind, element, id, dx, threshold, frame } = pointer;
  pointer = null;
  if (element.hasPointerCapture(key)) element.releasePointerCapture(key);
  if (kind === 'hold') {
    cancelAnimationFrame(frame);
    element.textContent = '按住';
    element.classList.remove('holding');
    element.style.removeProperty('--progress');
    if (event) report('已取消。按住 0.75 秒才会移除。');
  } else {
    rows.get(id).classList.remove('ready');
    element.style.transform = '';
    if (accept && dx >= threshold) activate(id);
    else if (dx) animate(element, [{ transform: 'translateX(-' + dx + 'px)' }, { transform: 'none' }], 160);
  }
}

function connectRow(row, id) {
  const track = row.querySelector('.track');
  const swipe = document.createElement('button');
  swipe.className = 'swipe';
  swipe.textContent = '移除';
  swipe.setAttribute('aria-label', '确认移除' + nameOf(id));
  swipe.onclick = () => remove(id);
  row.prepend(swipe);
  const button = document.createElement('button');
  track.append(button);
  button.addEventListener('pointerdown', e => begin(e, id, 'hold', button));
  track.addEventListener('pointerdown', e => begin(e, id, 'drag', track));
  // 键盘和辅助技术可走确认弹窗，不要求用户精确控制按住时长。
  button.onclick = event => {
    // 长按成功后同一按钮可能已变为“恢复”，松手产生的 click 仍归长按处理。
    if (event.detail > 0 && holdTarget === button) return;
    activate(id);
  };
}

function choose(event) {
  const button = event.target.closest('button');
  if (!button) return;
  endGesture();
  closeReveal();
  trigger = button.dataset.trigger || trigger;
  recovery = button.dataset.recovery || recovery;
  for (const option of modes.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option.dataset.trigger === trigger || option.dataset.recovery === recovery));
  }
  get('insight').textContent = tips[trigger][0];
  get('tradeoff').textContent = recovery === 'inline' ? '每首歌保留位置，方便核对，也会占用空间。' : '连着移除多首后，仍能从「已移除」找回。';
  render();
  report(tips[trigger][1]);
}

for (const [id, row] of rows) connectRow(row, id);
const empty = document.createElement('li');
empty.id = 'empty';
empty.textContent = '歌单空了。到「已移除」里挑一首放回来。';
get('queue').append(empty);
modes.onclick = choose;
get('history').onclick = () => openDialog();
get('cancel').onclick = () => dialog.close();
dialog.addEventListener('close', syncClock);
get('reset').onclick = () => {
  endGesture();
  exposed = null;
  requests.forEach(handle => clearTimeout(handle));
  requests.clear();
  list.reset();
  get('fail').checked = false;
  render();
  report(tips[trigger][1]);
};
get('reduce').onchange = () => {
  get('reduce').defaultChecked = get('reduce').checked;
  syncMotion();
};
systemMotion.addEventListener('change', syncMotion);
for (const event of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) {
  feedback.addEventListener(event, () => queueMicrotask(syncClock));
}
document.addEventListener('pointerdown', event => {
  holdTarget = null;
  if (exposed && !rows.get(exposed).contains(event.target)) closeReveal();
}, true);
document.addEventListener('pointermove', move);
document.addEventListener('pointerup', event => endGesture(event, true));
for (const event of ['pointercancel', 'lostpointercapture']) document.addEventListener(event, endGesture);
window.addEventListener('scroll', closeReveal, { passive: true });
window.addEventListener('blur', () => endGesture());
document.addEventListener('visibilitychange', () => { endGesture(); syncClock(); });
document.addEventListener('keydown', event => {
  if (dialog.open) return;
  if (event.key === 'Escape') { endGesture(); closeReveal(); }
  if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z' && list.latest) {
    event.preventDefault();
    restore(list.latest);
  }
});
window.addEventListener('pagehide', event => {
  endGesture();
  if (!event.persisted) {
    stopClock();
    requests.forEach(handle => clearTimeout(handle));
  }
});
window.addEventListener('pageshow', syncClock);
syncMotion();
render();
for (const el of [feedback, modes, get('reset'), get('controls')]) el.hidden = false;
