// 用一张表确定每片的延时、朝向和裁切范围。尺寸都按整幅图的比例给出。
function planBlinds(mode, count = 6, duration = 600, stagger = 70) {
  const horizontal = mode === 'rows';
  const center = (count - 1) / 2;
  const blades = Array.from({ length: count }, (_, i) => {
    const distance = Math.floor(Math.abs(i - center));
    const rank = mode === 'sync' ? 0 : mode === 'center' ? distance : i;
    return {
      start: i / count,
      end: (i + 1) / count,
      delay: rank * stagger,
      angle: horizontal || (mode === 'center' && i < center) ? 180 : -180,
    };
  });
  return {
    horizontal, blades, duration,
    total: duration + Math.max(...blades.map(blade => blade.delay)),
  };
}

// 只在一段完整换图后才换起点。拖回、重播和切换布局都沿用同一对画面。
class Sequence {
  constructor(length) {
    this.length = length;
    this.index = 0;
    this.time = 0;
    this.plan = planBlinds('wave');
  }
  get next() { return (this.index + 1) % this.length; }
  get total() { return this.plan.total; }
  get finished() { return this.time === this.total; }
  get turning() { return this.time > 0 && !this.finished; }
  seek(ms) { this.time = Math.max(0, Math.min(this.total, ms)); }
  startNext() {
    if (!this.finished) return;
    this.index = this.next;
    this.seek(0);
  }
  change(mode) {
    const position = this.time / this.total;
    this.plan = planBlinds(mode);
    this.seek(position * this.total);
  }
}
