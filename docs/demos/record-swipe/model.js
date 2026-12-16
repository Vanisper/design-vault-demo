// 坐标以相邻两张封面的中心距为一格。向左划动为正，时间用毫秒。
function positionAt(points, at) {
  if (at <= points[0].t) return points[0].x;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (at <= b.t) return a.x + (b.x - a.x) * (at - a.t) / (b.t - a.t);
  }
  return points.at(-1).x;
}

function readRelease(points) {
  const end = points.at(-1);
  const windowStart = Math.max(points[0].t, end.t - 80);
  const elapsed = end.t - windowStart;
  // 松手也是一个采样点。手指停住时，之前的快划不能继续贡献速度。
  const velocity = elapsed < 16 ? 0 : (end.x - positionAt(points, windowStart)) * 1000 / elapsed;
  return { distance: end.x, velocity };
}

function chooseRecord(start, count, { distance, velocity }) {
  function nearest(offset) {
    const step = Math.abs(offset) < .5 ? 0 : Math.sign(offset);
    return Math.min(count - 1, Math.max(0, start + step));
  }
  // 预估 160ms，速度最多贡献 0.42 格。只有非常短的抖动时仍然留在原位。
  const lead = Math.max(-.42, Math.min(.42, velocity * .16));
  return { distance: nearest(distance), momentum: nearest(distance + lead) };
}

// 边界还能拖出一小段，阻力逐渐增大。放手后目标仍在首尾两张之间。
function stretch(start, count, distance) {
  const low = Math.max(-1, -start);
  const high = Math.min(1, count - 1 - start);
  const bounded = Math.max(low, Math.min(high, distance));
  const extra = distance - bounded;
  return start + bounded + extra / (1 + Math.abs(extra) / .14);
}

// 弹簧的解析解。目标由上面的选片规则决定，回弹只影响到达过程。
function settleRecord(from, to, velocity, elastic) {
  const offset = from - to;
  const speed = Math.max(-3, Math.min(3, velocity));
  const decay = elastic ? 12 : 20;
  const frequency = 14;
  return ms => {
    const t = ms / 1000;
    const trend = speed + decay * offset;
    const displacement = elastic
      ? offset * Math.cos(frequency * t) + trend * Math.sin(frequency * t) / frequency
      : offset + trend * t;
    return to + displacement * Math.exp(-decay * t);
  };
}
