// 只有参考脚本及复用它的适配器会载入本文件。
// 预览只执行本地动作。输入框的回车与点按走同一条路径，不提交表单或放宽沙箱权限。
function activateOnEnter(button, signal) {
  button.form.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || event.defaultPrevented) return;
    if (!(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    if (!event.repeat) button.click();
  }, { signal });
}

function localAction(button, action, signal) {
  button.type = 'button';
  activateOnEnter(button, signal);
  button.addEventListener('click', () => {
    if (button.form.noValidate || button.form.reportValidity()) action();
  }, { signal });
}

function mountDeck(root, run, options) {
  // 把交互按钮留在原位，只让牌面移动。键盘焦点和点击范围不会跟着透明卡片移走。
  const button = root.querySelector('button.deck-top');
  const front = document.createElement('div');
  front.className = button.className;
  front.setAttribute('aria-hidden', 'true');
  button.replaceChildren();
  button.className = 'deck-toggle';
  button.before(front);

  function labelCard(card, title, hint) {
    const heading = document.createElement('strong');
    heading.textContent = title;
    card.replaceChildren(heading, hint);
    return title + '，' + hint;
  }
  const first = labelCard(front, '01 · 清晨', '点按看下一张');
  const second = labelCard(root.querySelector('.deck-mid'), '02 · 黄昏', '点按放回上一张');

  // 映射整段滑杆，避免窄屏上的多个值被截成同一个滑出距离。
  const maxOffset = 200;
  root.style.setProperty('--deck-ratio', Math.min(1, options.offset / maxOffset));
  run(root, options);
  const describe = () => {
    button.setAttribute('aria-label', root.classList.contains('is-shuffling') ? second : first);
  };
  root.addEventListener('click', describe);
  describe();
}

function mountAuth(root, options, run) {
  const find = selector => root.querySelector(selector);
  run(root, options);
  const status = document.createElement('small');
  status.setAttribute('role', 'status');
  root.append(status);
  const syncMode = () => {
    find('.atm-extra').inert = root.dataset.mode !== 'signup';
    status.textContent = '仅供体验，请使用示例信息';
  };
  root.addEventListener('click', event => {
    if (event.target.closest('[data-auth-mode]')) syncMode();
  });
  syncMode();
  localAction(find('[data-auth-submit]'), () => {
    status.textContent = root.dataset.mode === 'signup' ? '已模拟注册，未创建账号' : '已模拟登录，未发送信息';
  });
}

function exampleButton(label, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'example-action';
  button.textContent = label;
  button.addEventListener('click', onClick);
  document.body.append(button);
  return button;
}

// 三种进度展示共用同一组模拟回报。用户已点按时不再补发首次进度。
function mountProgress(update) {
  const steps = [48, 78, 100, 0];
  let count = 0;
  const advance = () => update(steps[count++ % steps.length]);
  const button = exampleButton('切换进度', advance);
  const start = requestAnimationFrame(() => {
    if (!count) advance();
  });
  return {
    destroy() {
      cancelAnimationFrame(start);
      button.removeEventListener('click', advance);
      button.remove();
    },
  };
}

function mountChart(root, options, run, label) {
  const values = { week: [38, 52, 44, 66, 58, 72, 60], last: [62, 48, 70, 40, 56, 36, 50] };
  const graph = run(root, options);
  const buttons = document.querySelectorAll('[data-range]');
  label?.('week', values.week);
  for (const button of buttons) {
    button.onclick = () => {
      const key = button.dataset.range;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      label?.(key, values[key]);
      graph.set(values[key]);
    };
  }
  return {
    destroy() {
      buttons.forEach(button => { button.onclick = null; });
      graph.destroy();
    },
  };
}

function mountReference(root, options, run, { id, selector }) {
  const find = (query) => document.querySelector(query);
  const all = (query) => [...document.querySelectorAll(query)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function fillList(target) {
    target.replaceChildren();
    for (const name of ['晨光与薄雾', '山间一日', '海岸速写', '穿过松林', '落日之后', '夜色留白']) {
      const item = document.createElement('article');
      item.className = 'story';
      item.textContent = name;
      target.append(item);
    }
  }

  switch (id) {
    case 'frosted-sticky-header':
    case 'hide-on-scroll-header':
      fillList(find('main'));
      break;
    case 'collapsing-header':
      fillList(find('.ch-sub').nextElementSibling);
      break;
    case 'tracing-beam':
      fillList(root.appendChild(document.createElement('section')));
      break;
    case 'underline-draw':
    case 'spotlight-card':
    case 'parallax':
    case 'ripple':
    case 'tilt-3d':
    case 'magnetic':
    case 'link-preview':
    case 'accordion':
      return run(all(selector), options);
    case 'fade-in-up':
    case 'counter':
      return all(selector).forEach(el => run(el, options));
    case 'shared-element': {
      const detail = find('.detail');
      const hero = find('.detail .hero');
      const back = find('.back');
      let opened;
      root.onclick = event => {
        const cover = event.target.closest('.cover');
        if (!cover) return;
        opened = cover;
        const first = cover.getBoundingClientRect();
        const image = cover.querySelector('img');
        hero.src = image.src;
        hero.alt = image.alt;
        root.hidden = true;
        detail.hidden = false;
        run(first, hero, options);
        back.focus({ preventScroll: true });
      };
      back.onclick = () => {
        const first = hero.getBoundingClientRect();
        root.hidden = false;
        detail.hidden = true;
        run(first, opened, options);
        opened.focus({ preventScroll: true });
      };
      return;
    }
    case 'page-transition': {
      let next = false;
      root.textContent = '01　山间一日';
      const button = exampleButton('下一页 →', () => run(() => {
        next = !next;
        root.textContent = next ? '02　落日之后' : '01　山间一日';
        root.classList.toggle('sunset', next);
        button.textContent = next ? '← 返回' : '下一页 →';
      }, { ...options, direction: next ? 'back' : 'forward' }));
      return;
    }
    case 'layout-flip': {
      const buttons = all('.filters button');
      buttons.forEach(button => button.onclick = () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        run(root, () => {
          for (const item of root.children) {
            item.hidden = Boolean(button.dataset.tag) && item.dataset.tag !== button.dataset.tag;
          }
        }, options);
      });
      return;
    }
    case 'progress':
    case 'progress-ring':
    case 'wavy-progress': {
      const ctl = id === 'progress' ? null : run(root, options);
      return mountProgress(value => {
        if (id === 'progress') {
          run(root, value, options);
          find('#upload-note').textContent = '模拟上传 · ' + value + '%';
        } else if (id === 'progress-ring') ctl.set(value);
        else ctl.setValue(value);
      });
    }
    case 'spring':
      return run(root, [{ translate: '0 -80px', scale: 0.92 }, { translate: '0 0', scale: 1 }], options);
    case 'confetti-burst':
      root.onclick = () => {
        root.textContent = '已完成 ✓';
        run(root, options);
      };
      return;
    case 'slide-panel': {
      const panel = run(root, { ...options, side: 'left' });
      const button = find('#menu-button');
      button.onclick = () => panel.toggle();
      find('#drawer-close').onclick = () => panel.close();
      root.addEventListener('panelchange', e => button.setAttribute('aria-expanded', String(e.detail.open)));
      return;
    }
    case 'shake':
      find('#password').placeholder = '留空试试';
      localAction(root, () => {
        const empty = !find('#password').value;
        find('#password').setAttribute('aria-invalid', String(empty));
        find('#password-error').textContent = empty ? '示例校验 · 请填写内容' : '示例校验通过';
        if (empty) run(root, options);
      });
      return;
    case 'crossfade':
    case 'blinds-swap': {
      const ctl = run(root, options);
      if (!ctl) throw new Error('无法初始化轮播 ' + id);
      find(id === 'crossfade' ? '#next-photo' : '#poster-next').onclick = () => ctl.next();
      return;
    }
    case 'loading-button': {
      find('#email').value = 'demo@example.com';
      const ctl = run(root, options);
      localAction(root, () => ctl.run(() => pause(1050)));
      return;
    }
    case 'theme-circle-reveal':
      return run(root, root.querySelector('button'), options);
    case 'toast-stack': {
      const stack = run(root, options);
      let n = 0;
      const add = () => stack.push(['已保存草稿', '已添加书签', '已更新封面'][n++ % 3]);
      add();
      exampleButton('添加通知', add);
      return;
    }
    case 'modal-dialog':
      return run(root, { ...options, trigger: find('#open-btn') });
    case 'hold-to-confirm':
      return run(root, { ...options, onConfirm: () => {
        find('.htc-label').textContent = '已确认 ✓';
      } });
    case 'scroll-edge-fade':
      root.onclick = e => {
        if (!e.target.matches('button')) return;
        all('.chip-bar button').forEach(b => b.classList.toggle('is-on', b === e.target));
        e.target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'instant' : 'smooth' });
      };
      break;
    case 'elastic-tab-indicator': {
      const ctl = run(root, { ...options, pages: find('.eti-pages') });
      const button = find('.eti-slow-toggle');
      button.onclick = () => {
        const slow = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(slow));
        ctl.setTimeScale(slow ? 0.3 : 1);
      };
      return;
    }
    case 'card-deck-shuffle':
      return mountDeck(root, run, options);
    case 'expanding-search':
      activateOnEnter(find('.es-toggle'));
      break;
    case 'auth-tab-morph':
      return mountAuth(root, options, run);
    case 'chat-stick-bottom': {
      const append = text => {
        const line = document.createElement('div');
        line.className = 'msg';
        line.textContent = text;
        root.append(line);
      };
      ['对比稿已经整理好了', '先试下折叠标题？', '好，我再看看窄屏'].forEach(append);
      root.scrollTop = root.scrollHeight;
      const input = find('.chat-composer input');
      localAction(find('.chat-composer button'), () => {
        append(input.value.trim() || '新的演示消息');
        input.value = '';
      });
      break;
    }
    case 'split-flap': {
      const ctl = run(root, options);
      let minutes = 42;
      root.setAttribute('role', 'button');
      root.tabIndex = 0;
      root.onclick = () => ctl.set('08:' + String(++minutes % 60).padStart(2, '0'));
      root.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          root.click();
        }
      };
      return;
    }
    case 'section-spy':
      root.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (link && !event.defaultPrevented) {
          event.preventDefault();
          find(link.hash).scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
        }
      });
      break;
    case 'pull-refresh': {
      let count = 0;
      const ctl = run(root, { ...options, onRefresh: async signal => {
        await pause(750);
        if (signal?.aborted) return;
        const li = document.createElement('li');
        li.textContent = '刚刚 · 新的本地消息 ' + ++count;
        root.querySelector('ul').prepend(li);
      } });
      find('[data-refresh]').onclick = () => ctl.refresh();
      return;
    }
    case 'line-morph':
      return mountChart(root, options, run);
    case 'scroll-page-turn': {
      const ctl = run(root, options);
      find('[data-pt-next]').onclick = () => ctl.next();
      find('[data-pt-prev]').onclick = () => ctl.prev();
      root.addEventListener('pagechange', e => {
        find('[data-pt-count]').textContent = '第 ' + (e.detail.index + 1) + ' 页 / 共 ' + e.detail.pages + ' 页';
      });
      return;
    }
    case 'otp-digit-fill': {
      const ctl = run(root, options);
      ctl.fill('482916');
      exampleButton('换一组示例数字', () => ctl.fill(String(Math.floor(Math.random() * 900000) + 100000)));
      return;
    }
    case 'text-reveal-highlight': {
      const ctl = run(root, options);
      if (reduced) return ctl.playSequence();
      const update = () => ctl.setProgress(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
      addEventListener('scroll', update, { passive: true });
      update();
      return;
    }
    case 'number-flow': {
      const ctl = run(root, options);
      let current = '128';
      const flip = () => {
        const next = current === '128' ? '256' : '128';
        if (reduced) ctl.resetTo(next);
        else {
          ctl.prepare(current, next);
          requestAnimationFrame(() => requestAnimationFrame(() => ctl.settle()));
        }
        root.setAttribute('aria-label', next);
        current = next;
      };
      exampleButton('切换数字', flip);
      flip();
      return;
    }
  }
  return run(root, options);
}
