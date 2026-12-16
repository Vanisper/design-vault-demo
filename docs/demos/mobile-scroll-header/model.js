// 顶栏位移按列表内的逻辑坐标计算，封面高度和浏览器外层滚动不参与判断。
const HeaderMotion = {
  glass(y, reduced) {
    const progress = Math.min(1, Math.max(0, y) / 132);
    const solid = progress >= 0.56;
    return {
      progress,
      solid,
      opacity: reduced ? (solid ? 0.92 : 0) : Number((0.84 * progress).toFixed(3)),
      blur: reduced ? (solid ? 12 : 0) : Math.round(18 * progress),
    };
  },

  collapse(y, reduced) {
    const progress = Math.min(1, Math.max(0, y) / 76);
    const collapsed = progress >= 0.72;
    return { collapsed, progress: reduced ? Number(collapsed) : progress };
  },

  // 反向时独立累计距离，微小抖动不会让导航频繁出现和消失。
  visibility(previous, scrollTop, reduced) {
    const y = Math.max(0, scrollTop);
    if (reduced || !previous || y <= 64) return { y, travel: 0, hidden: false };
    const delta = y - previous.y;
    const travel = previous.travel * delta < 0 ? delta : previous.travel + delta;
    if (Math.abs(travel) > 12) return { y, travel: 0, hidden: travel > 0 };
    return { y, travel, hidden: previous.hidden };
  },

  // 在封面中保留阅读进度，进入列表后保留距列表起点的距离。
  restoreY({ y, start }, nextStart) {
    return y < start ? nextStart * y / start : nextStart + y - start;
  },
};
