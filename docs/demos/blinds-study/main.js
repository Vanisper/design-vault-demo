(() => {
  const el = id => document.getElementById(id);
  const slides = [...el('gallery').children];
  if (!Element.prototype.animate || slides.length < 2) return;

  const sequence = new Sequence(slides.length);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const views = [el('origin'), el('fixed')];
  let edition = 'fixed';
  let frame = 0;
  let previous = null;
  let animations = [];
  let pose;

  function element(name) {
    const div = document.createElement('div');
    div.className = name;
    div.setAttribute('aria-hidden', 'true');
    return div;
  }

  // 保留同一时钟。暂停、变速、拖动时，两块画面都采样同一毫秒。
  function track(node, keys, timing) {
    const animation = node.animate(keys, { ...timing, fill: 'both' });
    animation.pause();
    animations.push(animation);
  }

  function bladeFace(slide, back, index, plan, improved, timing) {
    const face = element(back ? 'face reverse' : 'face');
    const crop = slide.cloneNode(true);
    if (improved) crop.querySelector('figcaption').remove();
    if (!plan.horizontal) crop.style.width = plan.blades.length * 100 + '%';
    crop.style[plan.horizontal ? 'top' : 'left'] = -index * 100 + '%';
    face.append(crop);
    if (improved) {
      const shade = element('shadow');
      face.append(shade);
      track(shade, { opacity: back ? [.5, .5, 0] : [0, .5, .5] }, timing);
    }
    return face;
  }

  function turn(pane, improved) {
    const { plan, index, next } = sequence;
    const layer = element(plan.horizontal ? 'slices rows' : 'slices');
    pane.classList.add('turning');
    pane.append(layer);

    if (improved) {
      const base = pane.querySelector('figure');
      const incoming = slides[next].querySelector('figcaption').cloneNode(true);
      incoming.className = 'incoming';
      incoming.setAttribute('aria-hidden', 'true');
      base.append(incoming);
      const out = base.querySelector('figcaption');
      const timing = { duration: Math.min(140, plan.total * .2) };
      track(out, { opacity: [1, 0] }, { ...timing, delay: plan.total * .50 - timing.duration });
      track(incoming, { opacity: [0, 1] }, { ...timing, delay: plan.total * .50 });
    }

    const axis = plan.horizontal ? 'X' : 'Y';
    const edge = plan.horizontal ? 'top' : 'left';
    const dimension = plan.horizontal ? 'height' : 'width';
    plan.blades.forEach(({ start, end, delay, angle }, i) => {
      const blade = element('blade');
      blade.style[edge] = start * 100 + '%';
      blade.style[dimension] = (end - start) * 100 + '%';
      const timing = { delay, duration: plan.duration, easing: 'cubic-bezier(.4, 0, .2, 1)' };
      blade.append(
        bladeFace(slides[index], false, i, plan, improved, timing),
        bladeFace(slides[next], true, i, plan, improved, timing)
      );
      layer.append(blade);
      const rotation = value => 'perspective(800px) rotate' + axis + '(' + value + 'deg)';
      track(blade, { transform: [rotation(0), rotation(angle)] }, timing);
    });
  }

  function compose() {
    for (const track of animations) track.cancel();
    animations = [];
    el('stage').classList.toggle('paired', edition === 'pair');
    for (const view of views) {
      view.hidden = edition !== 'pair' && view.id !== edition;
      const pane = view.querySelector('.window');
      pane.replaceChildren();
      pane.classList.remove('turning');
      if (view.hidden) continue;
      pane.append(slides[sequence.finished ? sequence.next : sequence.index].cloneNode(true));
      if (sequence.turning) turn(pane, view.id === 'fixed');
    }
  }

  function inspectingEnd() {
    return edition === 'pair' && !frame && Math.round(sequence.time) === sequence.total - 4;
  }

  function render(force = false) {
    const nextPose = sequence.turning ? 'blades' : sequence.finished ? 'after' : 'before';
    if (force || pose !== nextPose) {
      compose();
      pose = nextPose;
    }
    for (const animation of animations) animation.currentTime = sequence.time;
    const t = Math.round(sequence.time);
    el('time').max = sequence.total;
    el('time').value = t;
    el('stamp').value = t + ' / ' + sequence.total + ' ms';
    el('time').setAttribute('aria-valuetext', t + ' 毫秒，共 ' + sequence.total + ' 毫秒');
    const action = frame ? '暂停' : sequence.turning && !reduced.matches ? '继续' : '下一张';
    if (el('play').textContent === action && !force && frame) return;
    el('play').textContent = action;
    el('reduced').hidden = !reduced.matches;
    el('again').title = reduced.matches ? '回到换图前' : '重播';
    el('again').setAttribute('aria-label', reduced.matches ? '回到换图前' : '从头重播这次换图');
    el('inspect').textContent = inspectingEnd() ? '看拼合后' : '停在收尾前';
    if (!sequence.turning) {
      const index = sequence.finished ? sequence.next : sequence.index;
      const message = '当前画面，' + slides[index].querySelector('span').textContent;
      if (el('status').textContent !== message) el('status').textContent = message;
    }
    const guide = el('guide');
    if (sequence.turning && !frame && edition === 'pair') {
      guide.textContent = sequence.plan.horizontal ? '对比下边缘，参考画面会向上错一片。' : '比较右边缘和标题，参考画面会横移一片。';
    } else {
      guide.textContent = edition === 'pair' ? '拖动进度，两幅画面会停在同一毫秒。' : '点「同步对照」，看看画面如何拼合。';
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = null;
  }

  function complete() {
    stop();
    sequence.seek(sequence.total);
    render(true);
  }

  function tick(now) {
    const elapsed = previous === null ? 0 : now - previous;
    previous = now;
    sequence.seek(sequence.time + elapsed * Number(el('speed').value));
    if (sequence.finished) return complete();
    render();
    frame = requestAnimationFrame(tick);
  }

  function play() {
    if (reduced.matches) return complete();
    frame = requestAnimationFrame(tick);
    render(true);
  }

  el('play').onclick = () => {
    if (frame) {
      stop();
      render();
    } else {
      sequence.startNext();
      play();
    }
  };
  el('again').onclick = () => {
    stop();
    sequence.seek(0);
    if (reduced.matches) render(true);
    else play();
  };
  el('time').oninput = event => {
    stop();
    sequence.seek(Number(event.target.value));
    render();
  };
  el('inspect').onclick = () => {
    if (inspectingEnd()) return complete();
    stop();
    choose(el('view'), 'pair');
    edition = 'pair';
    sequence.seek(sequence.total - 4);
    render(true);
  };

  function choose(group, value) {
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.value === value));
    }
  }

  el('view').onclick = event => {
    const value = event.target.closest('button')?.value;
    if (!value || value === edition) return;
    choose(el('view'), value);
    edition = value;
    render(true);
  };
  el('motion').onclick = event => {
    const value = event.target.closest('button')?.value;
    if (!value) return;
    choose(el('motion'), value);
    sequence.change(value);
    if (frame || sequence.turning || reduced.matches) render(true);
    else {
      sequence.seek(0);
      play();
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) {
      stop();
      render();
    }
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches && (frame || sequence.turning)) complete();
    else render();
  });
  window.addEventListener('pagehide', () => {
    stop();
    render();
  });

  render(true);
  el('gallery').hidden = true;
  for (const id of ['view', 'stage', 'controls']) el(id).hidden = false;
  if (parent !== window && 'ResizeObserver' in window) {
    document.body.classList.add('embedded');
    const content = document.querySelector('main');
    const sendHeight = () => parent.postMessage({ type: 'vault:height', height: content.offsetHeight }, '*');
    new ResizeObserver(sendHeight).observe(content);
  }
})();
