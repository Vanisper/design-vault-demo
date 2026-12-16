// 时间由调用者提供。同一份队列可以在按钮、任务条和明细之间切换。
class BackupQueue {
  #items;
  #duration;
  #failure;
  #paused = false;

  constructor(ids, duration = 3000) {
    this.#duration = duration;
    this.#items = ids.map(id => ({ id }));
    this.reset();
  }

  reset() {
    this.#paused = false;
    this.#failure = null;
    for (const item of this.#items) Object.assign(item, { state: 'idle', elapsed: 0, attempts: 0 });
  }

  get items() {
    return this.#items.map(item => ({ ...item, percent: Math.floor(item.elapsed * 100 / this.#duration) }));
  }

  get phase() {
    if (this.#paused) return 'paused';
    const has = state => this.#items.some(item => item.state === state);
    if (has('idle')) return 'idle';
    if (has('running')) return 'running';
    if (has('cancelled')) return 'cancelled';
    return has('failed') ? 'failed' : 'complete';
  }

  get percent() {
    const elapsed = this.#items.reduce((sum, item) => sum + item.elapsed, 0);
    return Math.floor(100 * elapsed / (this.#duration * this.#items.length));
  }

  #next() {
    const next = this.#items.find(item => item.state === 'waiting');
    if (next) {
      next.state = 'running';
      next.attempts++;
    }
  }

  start(failure = null) {
    if (this.phase !== 'idle') return;
    this.#failure = failure;
    for (const item of this.#items) item.state = 'waiting';
    this.#next();
  }

  pause() {
    if (this.phase === 'running') this.#paused = true;
  }

  resume() {
    this.#paused = false;
  }

  cancel() {
    if (!['running', 'paused'].includes(this.phase)) return;
    this.#paused = false;
    for (const item of this.#items) {
      if (item.state === 'running' || item.state === 'waiting') {
        item.state = 'cancelled';
        item.elapsed = 0;
      }
    }
  }

  retry() {
    if (!['failed', 'cancelled'].includes(this.phase)) return;
    this.#failure = null;
    for (const item of this.#items) {
      if (item.state !== 'done') item.state = 'waiting';
    }
    this.#next();
  }

  advance(ms) {
    // 浏览器切回前台时，一次时间增量可能跨越多个文件。
    while (ms > 0 && this.phase === 'running') {
      const item = this.#items.find(entry => entry.state === 'running');
      const fails = item.id === this.#failure;
      const end = fails ? this.#duration * .6 : this.#duration;
      const step = Math.min(ms, end - item.elapsed);
      item.elapsed += step;
      ms -= step;
      if (item.elapsed < end) return;
      item.state = fails ? 'failed' : 'done';
      if (fails) item.elapsed = 0;
      this.#next();
    }
  }
}
