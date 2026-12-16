'use strict';

const get = id => document.getElementById(id);
const rows = new Map([...document.querySelectorAll('#tracks li')].map(row => [row.dataset.id, row]));
const selection = new BatchSelection([...rows.values()].map(row => row.dataset));
const dialog = document.querySelector('dialog');
const scopeField = dialog.querySelector('fieldset');
const title = id => rows.get(id).querySelector('strong').textContent;
const modes = document.querySelector('.options');
const filters = document.querySelector('.filters');
const hint = {
  edit: '先点「编辑」再选曲，适合平时很少批量操作的歌单。',
  hold: '长按歌曲半秒，或点「多选」进入。键盘可按回车。',
  always: '直接勾选歌曲。切换分类后，已选曲目会保留。',
};

let mode = 'always';
let editing = true;
let plan;
let hold;
let heldButton;

function render() {
  const selected = selection.selected;
  const visible = selection.visible;
  for (const [id, row] of rows) {
    row.hidden = !visible.includes(id);
    const button = row.querySelector('button');
    if (editing || selected.includes(id)) button.setAttribute('aria-pressed', String(selected.includes(id)));
    else button.removeAttribute('aria-pressed');
  }
  for (const option of modes.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option.dataset.mode === mode));
  }
  for (const option of filters.querySelectorAll('[data-filter]')) {
    option.setAttribute('aria-pressed', String(option.dataset.filter === selection.filter));
  }
  const editLabel = { always: '清空选择', edit: '编辑', hold: '多选' };
  get('edit').textContent = editing && mode !== 'always' ? '完成' : editLabel[mode];
  get('edit').disabled = mode === 'always' && !selected.length;
  get('hint').textContent = editing && mode !== 'always'
    ? '点歌曲改变选择。点「完成」退出，已选曲目保留。' : hint[mode];
  get('empty').hidden = visible.length !== 0;
  get('empty').textContent = selection.remaining.length
    ? '这个分类已空，切到「全部」查看其余歌曲。' : '歌单已空，点「重置」再试一次。';
  get('summary').textContent = '已选 ' + selected.length + ' 首 · 隐藏 ' + selection.hiddenCount + ' 首';
  get('review').disabled = !selected.length;
  get('retry').hidden = !selection.failed.length;
}

function selectTrack(id) {
  // 从长按进入时，保留跨入口带来的勾选。进入后再点才切换状态。
  if (editing || !selection.selected.includes(id)) selection.toggle(id);
  editing = true;
  get('result').textContent = '';
  render();
}

function cancelHold() {
  if (!hold) return;
  clearTimeout(hold.timer);
  hold.button.classList.remove('pressing');
  hold = null;
}

function startHold(event, id, button) {
  if (!event.isPrimary || event.button !== 0) return;
  heldButton = null;
  if (mode !== 'hold' || editing || hold) return;
  button.setPointerCapture(event.pointerId);
  button.classList.add('pressing');
  const timer = setTimeout(() => {
    cancelHold();
    heldButton = button;
    selectTrack(id);
  }, 500);
  hold = { timer, button, key: event.pointerId, x: event.clientX, y: event.clientY };
}

function connectTrack(row, id) {
  const button = document.createElement('button');
  button.append(...row.childNodes);
  row.append(button);
  button.addEventListener('pointerdown', event => startHold(event, id, button));
  button.addEventListener('contextmenu', event => {
    if (hold || heldButton === button) event.preventDefault();
  });
  button.addEventListener('click', event => {
    // 长按已选中一次，松手后的合成点击不能反选。键盘触发的 click 没有点击次数。
    if (heldButton === button && event.detail > 0) {
      heldButton = null;
      return;
    }
    if (!editing && (mode !== 'hold' || event.detail > 0)) {
      get('result').textContent = hint[mode];
      return;
    }
    selectTrack(id);
  });
}

function review(scope) {
  plan = selection.review(scope);
  const retrying = scope === 'failed';
  get('dialog-title').textContent = retrying ? '仅重试失败项' : '核对所选';
  scopeField.hidden = retrying;
  get('visible-label').textContent = '当前可见 (' + selection.visibleSelected.length + ')';
  get('all-label').textContent = '全部所选 (' + selection.selected.length + ')';
  const visible = selection.visible;
  const rowsToShow = retrying ? plan.ids : selection.selected;
  const included = new Set(plan.ids);
  const preview = rowsToShow.map(id => {
    const row = document.createElement('li');
    const label = document.createElement('small');
    row.classList.toggle('included', included.has(id));
    label.textContent = (visible.includes(id) ? '可见' : '隐藏') + (included.has(id) ? ' · 移除' : ' · 保留');
    row.append(title(id), label);
    return row;
  });
  get('review-list').replaceChildren(...preview);
  const hidden = plan.ids.filter(id => !visible.includes(id)).length;
  get('scope-note').textContent = !plan.ids.length
    ? '当前分类没有选中曲目。选择「全部所选」才能移除隐藏项。'
    : '将移除 ' + plan.ids.length + ' 首，包含 ' + hidden + ' 首隐藏曲目。曲库保留原曲。';
  get('confirm').textContent = '确认移除 ' + plan.ids.length + ' 首';
  get('confirm').disabled = !plan.ids.length;
}

function openReview(scope) {
  cancelHold();
  scopeField.querySelector('[value="visible"]').checked = true;
  review(scope);
  dialog.showModal();
  get('cancel').focus({ preventScroll: true });
}

function commit() {
  const failed = get('fail').checked ? plan.ids[0] : undefined;
  if (!selection.confirm(plan, failed)) return;
  get('fail').checked = false;
  dialog.close();
  const done = plan.ids.length - Number(Boolean(failed));
  get('result').textContent = failed
    ? '移除 ' + done + ' 首，《' + title(failed) + '》失败，仍在歌单。'
    : '已移除 ' + done + ' 首，其余选择保留。';
  render();
  const next = selection.failed.length ? 'retry' : selection.selected.length ? 'review' : 'reset';
  get(next).focus({ preventScroll: true });
}

for (const [id, row] of rows) connectTrack(row, id);
document.addEventListener('pointermove', event => {
  if (hold && event.pointerId === hold.key && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > 10) {
    cancelHold();
  }
});
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  document.addEventListener(name, event => { if (event.pointerId === hold?.key) cancelHold(); });
}
window.addEventListener('pagehide', cancelHold);
window.addEventListener('blur', cancelHold);
document.addEventListener('visibilitychange', cancelHold);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || dialog.open) return;
  cancelHold();
  if (editing && mode !== 'always') {
    editing = false;
    render();
    get('edit').focus();
  }
});
modes.onclick = event => {
  const next = event.target.dataset.mode;
  if (!next || next === mode) return;
  cancelHold();
  mode = next;
  editing = mode === 'always';
  get('result').textContent = '';
  render();
};
filters.querySelector('[role="group"]').onclick = event => {
  const next = event.target.dataset.filter;
  if (!next) return;
  cancelHold();
  selection.filterBy(next);
  render();
};
get('edit').onclick = () => {
  cancelHold();
  if (mode === 'always') selection.clear();
  else editing = !editing;
  get('result').textContent = '';
  render();
  if (mode === 'always') filters.querySelector('[aria-pressed="true"]').focus();
};
get('review').onclick = () => openReview('visible');
get('retry').onclick = () => openReview('failed');
scopeField.onchange = event => review(event.target.value);
get('cancel').onclick = () => dialog.close();
dialog.onclose = () => {
  if (!dialog.open) selection.cancel();
};
get('confirm').onclick = commit;
get('reset').onclick = () => {
  cancelHold();
  selection.reset();
  editing = mode === 'always';
  get('fail').checked = false;
  get('result').textContent = '已复原歌单，保留当前入口。';
  render();
};

render();
for (const control of [get('reset'), modes, get('hint'), filters, document.querySelector('footer')]) {
  control.hidden = false;
}
