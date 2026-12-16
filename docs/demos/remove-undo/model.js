// 歌单顺序和移除顺序是两件事。固定原曲序，单独记录仍未恢复的操作。
class Playlist {
  #order;
  #removed = new Map();

  constructor(ids) {
    this.#order = [...ids];
  }

  get active() { return this.#order.filter(id => !this.hasRemoved(id)); }
  get removed() { return [...this.#removed.keys()].reverse(); }
  get latest() { return this.removed[0]; }
  hasRemoved(id) { return this.#removed.has(id); }

  remove(id) {
    if (!this.#order.includes(id) || this.hasRemoved(id)) return null;
    const operation = { id };
    this.#removed.set(id, operation);
    return operation;
  }

  restore(id) { return this.#removed.delete(id); }
  reset() { this.#removed.clear(); }

  // 同一首歌可能在等待保存时被撤销、再移除。仅回滚发起请求的那次操作。
  rollback(operation) {
    return this.#removed.get(operation.id) === operation && this.restore(operation.id);
  }

  static gesture(dx, dy) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return 'pending';
    return dx > Math.abs(dy) * 1.4 ? 'swipe' : 'cancel';
  }
}
