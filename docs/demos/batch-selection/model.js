'use strict';

// 分类只改变可见集合。移除、失败和重试始终按歌单条目的身份结算。
class BatchSelection {
  #tracks;
  #chosen = new Set();
  #failed = new Set();
  #removed = new Set();
  #pending = null;
  #filter = 'all';

  constructor(tracks) {
    this.#tracks = new Map(tracks.map(({ id, category }) => [id, category]));
    if (this.#tracks.size !== tracks.length) throw new Error('歌单条目标识重复');
  }

  get filter() { return this.#filter; }
  get remaining() { return [...this.#tracks.keys()].filter(id => !this.#removed.has(id)); }
  get visible() { return this.remaining.filter(id => this.#filter === 'all' || this.#tracks.get(id) === this.#filter); }
  get selected() { return this.remaining.filter(id => this.#chosen.has(id)); }
  get visibleSelected() { return this.visible.filter(id => this.#chosen.has(id)); }
  get hiddenCount() { return this.#chosen.size - this.visibleSelected.length; }
  get failed() { return this.selected.filter(id => this.#failed.has(id)); }

  filterBy(category) {
    this.#pending = null;
    this.#filter = category;
  }

  toggle(id) {
    if (!this.visible.includes(id)) return;
    this.#pending = null;
    if (this.#chosen.has(id)) {
      this.#chosen.delete(id);
      this.#failed.delete(id);
    } else {
      this.#chosen.add(id);
    }
  }

  clear() {
    this.#pending = null;
    this.#chosen.clear();
    this.#failed.clear();
  }

  reset() {
    this.clear();
    this.#removed.clear();
    this.#filter = 'all';
  }

  // 确认按钮只接收最近一次核对的快照，不能在点击时重新猜操作范围。
  review(scope) {
    const ids = { visible: this.visibleSelected, all: this.selected, failed: this.failed }[scope];
    if (!Array.isArray(ids)) throw new Error('未知的移除范围');
    this.#pending = Object.freeze({ scope, ids: Object.freeze(ids) });
    return this.#pending;
  }

  cancel() { this.#pending = null; }

  confirm(plan, failedId) {
    if (!plan || this.#pending !== plan || !plan.ids.length) return false;
    this.#pending = null;
    for (const id of plan.ids) {
      if (id === failedId) {
        this.#failed.add(id);
      } else {
        this.#removed.add(id);
        this.#chosen.delete(id);
        this.#failed.delete(id);
      }
    }
    return true;
  }
}
