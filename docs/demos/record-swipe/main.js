(() => {
  const id = value => document.getElementById(value);
  const viewport = id('viewport');
  const track = id('sleeves');
  const sleeves = [...track.children];
  const names = sleeves.map(item => item.querySelector('h2').textContent);
  const last = sleeves.length - 1;
  const middle = Math.floor(last / 2);
  const rules = [...document.querySelectorAll('[data-rule]')];
  const labels = rules.map(button => button.querySelector('span').textContent);
  const examples = [...document.querySelectorAll('[data-example]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const presets = {
    flick: [{ t: 0, x: 0 }, { t: 80, x: .24 }],
    hold: [{ t: 0, x: 0 }, { t: 80, x: .24 }, { t: 390, x: .24 }],
    reverse: [{ t: 0, x: 0 }, { t: 350, x: .79 }, { t: 430, x: .59 }],
  };
  let rule = 'momentum';
  let selected = middle;
  let position = selected;
  let step = 0;
  let frame = 0;
  let drag = null;
  let gesture = null;

  function draw(at) {
    position = at;
    track.style.transform = 'translate3d(' + (-at * step) + 'px,0,0)';
    sleeves.forEach((sleeve, i) => {
      sleeve.style.opacity = String(1 - Math.min(1, Math.abs(at - i)) * .47);
    });
  }

  function mark(index) {
    selected = index;
    sleeves.forEach((sleeve, i) => sleeve.setAttribute('aria-current', String(i === index)));
    id('prev').disabled = !index;
    id('next').disabled = index === last;
    id('selection').textContent = names[index] + '　' + (index + 1) + ' / ' + names.length;
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function settle(to, speed = 0) {
    stop();
    mark(to);
    if (motion.matches || (position === to && !speed)) return draw(to);
    const curve = settleRecord(position, to, speed, id('elastic').checked);
    const start = performance.now();
    function tick(now) {
      const ms = Math.max(0, now - start);
      if (ms >= 660) {
        frame = 0;
        draw(to);
        return;
      }
      draw(curve(ms));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function describe() {
    if (!gesture) return;
    const { start, sample, result } = gesture;
    const shift = Math.round(Math.abs(sample.distance) * 100);
    const side = sample.distance < 0 ? '右' : '左';
    const speedSide = sample.velocity < 0 ? '右' : '左';
    const speed = Math.abs(sample.velocity).toFixed(2);
    id('reading').textContent = side + '划 ' + shift + '% · ' +
      (speed === '0.00' ? '松手时已停住' : '向' + speedSide + ' ' + speed + ' 格/秒');
    for (const button of rules) {
      const target = result[button.dataset.rule];
      button.querySelector('span').textContent = (start === target ? '留在' : '翻到') + '《' + names[target] + '》';
    }
    let explanation;
    if (result.distance !== result.momentum) {
      explanation = result.momentum === start
        ? '虽然拖过半格，松手前却在折回。考虑速度会留在原张。'
        : '还没拖过半格，松手时仍在快划。考虑速度会多走一张。';
    } else if ((start === 0 && sample.distance < 0) || (start === last && sample.distance > 0)) {
      explanation = '已经到边界。还能拉出一小段，松手后两种规则都回到这张。';
    } else if (result.distance === start) {
      explanation = '松手位置和预估落点都没过半格。试着划到同样位置，快速松手。';
    } else {
      explanation = '两种规则都过了半格。切换「弹性收尾」可以单独比较停靠手感。';
    }
    id('reason').textContent = explanation;
  }

  function release() {
    const { start, sample, result } = gesture;
    const from = stretch(start, names.length, sample.distance);
    draw(from);
    // 手指拉出边界时，封面只跟随了一小段，收尾也要减小初速。
    const damped = Math.abs(from - start - sample.distance) > .001;
    settle(result[rule], damped ? 0 : sample.velocity);
    describe();
  }

  function replay() {
    if (!gesture || drag) return;
    stop();
    const { start, points } = gesture;
    if (motion.matches) return release();
    const duration = points.at(-1).t;
    const rate = Math.max(1, duration / 900);
    const begin = performance.now();
    mark(start);
    draw(start + points[0].x);
    function tick(now) {
      const t = Math.max(0, now - begin) * rate;
      if (t >= duration) return release();
      draw(stretch(start, names.length, positionAt(points, t)));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function remember(start, points, example) {
    const sample = readRelease(points);
    gesture = { start, points, sample, result: chooseRecord(start, names.length, sample) };
    id('replay').disabled = false;
    examples.forEach(button => button.classList.toggle('chosen', button.dataset.example === example));
  }

  function record(event) {
    const x = drag.offset + (drag.x - event.clientX) / step;
    const t = Math.max(0, event.timeStamp - drag.began);
    const points = drag.points;
    if (t > points.at(-1).t) points.push({ t, x });
    else points.at(-1).x = x;
    return x;
  }

  function cancel() {
    if (!drag) return;
    const { pointerId } = drag;
    drag = null;
    if (viewport.hasPointerCapture(pointerId)) viewport.releasePointerCapture(pointerId);
    settle(selected);
  }

  viewport.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || drag || !step) return;
    stop();
    const start = Math.round(position);
    const offset = position - start;
    drag = { pointerId: e.pointerId, x: e.clientX, y: e.clientY, began: e.timeStamp,
      start, offset, points: [{ t: 0, x: offset }], locked: false };
    viewport.setPointerCapture(e.pointerId);
  });

  function move(e) {
    if (e.pointerId !== drag?.pointerId) return;
    if (!drag.locked) {
      const dx = Math.abs(drag.x - e.clientX);
      const dy = Math.abs(drag.y - e.clientY);
      if (Math.max(dx, dy) < 6) return;
      if (dx < dy * 1.3) return cancel();
      drag.locked = true;
    }
    const distance = record(e);
    draw(stretch(drag.start, names.length, distance));
  }
  viewport.addEventListener('pointermove', move);
  viewport.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.pointerId) return;
    move(e);
    if (!drag?.locked) return cancel();
    remember(drag.start, drag.points);
    drag = null;
    release();
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, e => { if (e.pointerId === drag?.pointerId) cancel(); });
  }

  function jump(index) {
    if (drag) return;
    const target = Math.min(last, Math.max(0, index));
    if (target === selected) return;
    // 直接选片开始下一轮试验，上一张的两个预测不再适用。
    if (gesture) {
      gesture = null;
      id('replay').disabled = true;
      examples.forEach(button => button.classList.remove('chosen'));
      rules.forEach((button, i) => { button.querySelector('span').textContent = labels[i]; });
    }
    id('reading').textContent = '已选中《' + names[target] + '》';
    id('reason').textContent = '从这张开始拖动。三个示例手势始终从《' + names[middle] + '》开始。';
    settle(target);
  }
  id('prev').onclick = () => jump(selected - 1);
  id('next').onclick = () => jump(selected + 1);
  viewport.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const to = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: last }[event.key];
    if (!Number.isInteger(to)) return;
    event.preventDefault();
    jump(to);
  });
  window.addEventListener('keydown', e => { if (e.key === 'Escape') cancel(); });
  window.addEventListener('blur', cancel);
  rules.forEach(button => button.onclick = () => {
    if (drag || button.dataset.rule === rule) return;
    rule = button.dataset.rule;
    rules.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    replay();
  });
  examples.forEach(button => button.onclick = () => {
    if (drag) return;
    const name = button.dataset.example;
    remember(middle, presets[name], name);
    replay();
  });
  id('elastic').onchange = replay;
  id('replay').onclick = replay;

  function resetPosition() {
    cancel();
    stop();
    draw(selected);
  }
  function measure() {
    step = sleeves[1].getBoundingClientRect().left - sleeves[0].getBoundingClientRect().left;
    resetPosition();
  }

  const observer = new ResizeObserver(measure);
  observer.observe(viewport);
  observer.observe(sleeves[0]);
  motion.addEventListener('change', resetPosition);
  document.addEventListener('visibilitychange', () => { if (document.hidden) resetPosition(); });
  window.addEventListener('pagehide', resetPosition);
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'group');
  viewport.setAttribute('aria-label', '唱片封面，可拖动或按左右方向键');
  id('hint').textContent = '拖动封面，松手看落点';
  document.querySelector('main').classList.add('ready');
  document.querySelector('nav').hidden = id('lab').hidden = false;
  id('fallback').hidden = true;
  mark(selected);
  measure();
})();
