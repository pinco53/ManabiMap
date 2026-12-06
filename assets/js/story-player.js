(() => {
  const stories = window.manabiStoryLibrary;
  if (!stories?.length) return;
  const theater = document.querySelector('.theater');
  const video = document.querySelector('#film');
  const outgoing = document.querySelector('.outgoing');
  const ambience = document.querySelector('.ambience');
  const play = document.querySelector('.playback');
  const sound = document.querySelector('.sound');
  const seek = document.querySelector('.seek');
  const status = document.querySelector('.status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let request = 0;
  let direction = 1;
  let fade;
  let resumeOnReturn = false;
  let holding = false;
  const prologue = document.querySelector('.prologue');
  const frames = prologue.querySelector('.frames');
  const replay = document.querySelector('.replay');
  const lineEl = document.createElement('div');
  lineEl.className = 'line';
  lineEl.setAttribute('aria-live', 'polite');
  frames.after(lineEl);
  const SVG = 'http://www.w3.org/2000/svg';
  const threads = document.createElementNS(SVG, 'svg');
  threads.setAttribute('class', 'threads');
  threads.setAttribute('viewBox', '0 0 100 100');
  threads.setAttribute('preserveAspectRatio', 'none');
  threads.setAttribute('aria-hidden', 'true');
  const intro = window.manabiStoryPrologue;
  const scenes = {list: [], items: [], index: -1, timer: 0, due: 0, left: 0, shown: ''};
  const SPOTS = [[-14, -4, .74, '-1.2%', '-1%'], [13, 3, .66, '1.4%', '.8%'], [-6, 5, .8, '1%', '-1.2%'], [9, -3, .86, '-1.4%', '1%'], [0, -6, .7, '1%', '1%']];
  const SCENE_HOLD = 5200;
  const DUST = [[4, 22, 1.5], [9, 84, 1], [12, 38, 1], [22, 12, 1.5], [26, 46, 1], [28, 95, 1.5], [37, 62, 1], [38, 8, 1], [49, 74, 1.5], [52, 18, 1], [56, 90, 1], [58, 36, 1.5], [69, 80, 1], [71, 8, 1], [83, 64, 1.5], [86, 30, 1], [95, 12, 1.5], [97, 86, 1]];
  const SCENE_FADE = 1700;

  function buildScenes(list) {
    frames.replaceChildren(threads);
    threads.replaceChildren();
    let last = null;
    const named = {};
    DUST.forEach(([x, y, r]) => {
      const dot = document.createElement('i');
      dot.className = 'dust';
      dot.style.cssText = 'left:' + x + '%;top:' + y + '%;--r:' + r + 'px;animation-delay:' + (-x / 9).toFixed(1) + 's';
      frames.append(dot);
    });
    scenes.items = list || [];
    scenes.list = scenes.items.map((item, index) => {
      const figure = document.createElement('figure');
      figure.className = 'frame';
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      const spot = SPOTS[index % SPOTS.length];
      const node = item.node || item.open;
      if (node) {
        const origin = named[node.from] || last;
        if (item.open) figure.style.cssText = '';
        else figure.style.cssText = '--x:' + (node.x - 50) + '%;--y:' + (node.y - 50) + '%;--s:.46;--dx:0%;--dy:0%';
        const star = document.createElement('div');
        star.className = item.open ? 'star open' : 'star';
        star.style.left = node.x + '%';
        star.style.top = node.y + '%';
        const word = document.createElement('span');
        word.textContent = node.word || '';
        star.append(word);
        figure.star = star;
        if (origin) {
          const thread = document.createElementNS(SVG, 'line');
          thread.setAttribute('x1', origin.x);
          thread.setAttribute('y1', origin.y);
          thread.setAttribute('x2', origin.x);
          thread.setAttribute('y2', origin.y);
          if (item.open) thread.setAttribute('class', 'open');
          thread.from = origin;
          thread.to = node;
          threads.append(thread);
          figure.thread = thread;
        }
        last = node;
        named[node.word] = node;
      } else {
        figure.style.cssText = '--x:' + spot[0] + '%;--y:' + spot[1] + '%;--s:' + spot[2] + ';--dx:' + spot[3] + ';--dy:' + spot[4];
      }
      if (item.image) figure.append(image);
      frames.append(figure);
      if (figure.star) frames.append(figure.star);
      return figure;
    });
  }

  function preload(index) {
    const image = scenes.list[index]?.querySelector('img');
    if (image && !image.getAttribute('src') && scenes.items[index].image) image.src = scenes.items[index].image;
  }

  function showLine(item) {
    const text = (item.label || '') + '\n' + (item.line || '');
    if (text === scenes.shown) return;
    scenes.shown = text;
    lineEl.classList.remove('is-on');
    setTimeout(() => {
      if (scenes.shown !== text) return;
      lineEl.replaceChildren();
      if (item.label) {
        const label = document.createElement('span');
        label.className = 'label';
        label.textContent = item.label;
        lineEl.append(label);
      }
      lineEl.append(item.line || '');
      lineEl.classList.add('is-on');
    }, 520);
  }

  function drawThread(thread) {
    thread.drawn = true;
    const {from, to} = thread;
    const start = performance.now() + 300;
    const span = reducedMotion.matches ? 1 : 2400;
    const step = now => {
      if (!thread.drawn) return;
      const t = Math.min(1, Math.max(0, (now - start) / span));
      const k = t * t * (3 - 2 * t);
      thread.setAttribute('x2', from.x + (to.x - from.x) * k);
      thread.setAttribute('y2', from.y + (to.y - from.y) * k);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function nextScene() {
    const previous = scenes.list[scenes.index];
    previous?.classList.remove('is-on');
    previous?.classList.add('is-gone');
    scenes.index += 1;
    const figure = scenes.list[scenes.index];
    preload(scenes.index + 1);
    preload(scenes.index + 2);
    if (!figure) { scenes.shown = ''; lineEl.classList.remove('is-on'); schedule(endPrologue, SCENE_FADE); return; }
    previous?.star?.classList.add('is-lit');
    figure.classList.remove('is-gone');
    figure.classList.add('is-on');
    if (figure.thread) drawThread(figure.thread);
    if (scenes.items[scenes.index].open) setTimeout(() => figure.star?.classList.add('is-lit'), 2600);
    prologue.classList.toggle('is-map', Boolean(scenes.items[scenes.index].map));
    prologue.classList.toggle('is-sky', Boolean(scenes.items[scenes.index].node || scenes.items[scenes.index].map));
    showLine(scenes.items[scenes.index]);
    schedule(nextScene, scenes.items[scenes.index].hold || SCENE_HOLD);
  }

  function schedule(fn, wait) {
    clearTimeout(scenes.timer);
    scenes.next = fn;
    scenes.due = performance.now() + wait;
    scenes.timer = setTimeout(fn, wait);
  }

  function setCaption(series, title) {
    document.querySelector('.series').textContent = series || '';
    document.querySelector('h1').textContent = title || '';
  }

  function startPrologue() {
    if (!scenes.list.length) return false;
    ++request;
    video.pause();
    holding = true;
    scenes.index = -1;
    scenes.shown = '';
    scenes.list.forEach(figure => {
      figure.classList.remove('is-on', 'is-gone');
      figure.star?.classList.remove('is-lit');
      if (figure.thread) { figure.thread.drawn = false; figure.thread.setAttribute('x2', figure.thread.from.x); figure.thread.setAttribute('y2', figure.thread.from.y); }
    });
    prologue.classList.remove('is-map', 'is-sky');
    lineEl.classList.remove('is-on');
    preload(0);
    preload(1);
    if (!intro) setCaption(stories[current].series, stories[current].title);
    theater.classList.toggle('quiet-caption', Boolean(intro));
    theater.classList.add('in-prologue');
    prologue.hidden = false;
    replay.hidden = true;
    schedule(nextScene, 500);
    prologue.querySelector('.skip').focus({preventScroll: true});
    return true;
  }

  function endPrologue() {
    if (!holding) return;
    clearTimeout(scenes.timer);
    scenes.left = 0;
    holding = false;
    setCaption(stories[current].series, stories[current].title);
    theater.classList.remove('in-prologue');
    prologue.hidden = true;
    replay.hidden = false;
    video.currentTime = 0;
    begin();
  }

  function showMessage(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  function updatePlay() {
    const label = video.paused ? '再生' : '一時停止';
    theater.classList.toggle('is-playing', !video.paused);
    play.classList.toggle('is-paused', video.paused);
    play.setAttribute('aria-label', label);
    play.title = label;
  }

  function begin() {
    if (holding) return;
    const id = ++request;
    if (document.hidden) { resumeOnReturn = true; return; }
    video.play().catch(error => {
      if (id !== request || error.name === 'AbortError') return;
      outgoing.hidden = true;
      updatePlay();
      showMessage(error.name === 'NotAllowedError' ? '再生ボタンで物語が始まります。' : '映像を読み込めませんでした。');
    });
  }

  function select(index) {
    const story = stories[index];
    current = index;
    if (!holding) setCaption(story.series, story.title);
    document.querySelector('.position').textContent = (index + 1) + ' / ' + stories.length;
    ambience.src = story.scene || story.poster;
    if (!intro) buildScenes(story.scenes);
    video.setAttribute('aria-label', story.title);
    video.poster = story.poster || '';
    if (video.getAttribute('src') !== story.src) video.src = story.src;
    else video.currentTime = 0;
    seek.value = 0;
    showMessage('');
    begin();
  }

  function advance(step) {
    if (stories.length < 2) return;
    direction = step;
    fade?.cancel();
    outgoing.hidden = true;
    if (!reducedMotion.matches && video.readyState >= 2) {
      outgoing.width = video.videoWidth;
      outgoing.height = video.videoHeight;
      outgoing.getContext('2d').drawImage(video, 0, 0);
      outgoing.hidden = false;
    }
    select((current + step + stories.length) % stories.length);
  }

  video.addEventListener('playing', () => {
    showMessage('');
    updatePlay();
    if (outgoing.hidden) return;
    if (reducedMotion.matches) { outgoing.hidden = true; return; }
    const timing = {duration: 680, easing: 'cubic-bezier(.16,.72,.22,1)'};
    video.animate([{opacity: .45, transform: 'translateY(' + direction * 8 + '%)'}, {opacity: 1, transform: 'none'}], timing);
    fade = outgoing.animate([{opacity: 1}, {opacity: 0, transform: 'translateY(' + direction * -8 + '%)'}], timing);
    fade.onfinish = () => { outgoing.hidden = true; };
  });
  video.addEventListener('pause', updatePlay);
  video.addEventListener('ended', () => advance(1));
  video.addEventListener('error', () => {
    outgoing.hidden = true;
    showMessage('映像を読み込めませんでした。');
  });
  video.addEventListener('timeupdate', () => {
    if (video.duration > 0) {
      seek.value = 100 * video.currentTime / video.duration;
      seek.setAttribute('aria-valuetext', Math.floor(video.currentTime) + '秒 / ' + Math.round(video.duration) + '秒');
    }
  });
  seek.addEventListener('input', () => {
    if (Number.isFinite(video.duration)) video.currentTime = video.duration * seek.value / 100;
  });
  function togglePlayback() {
    if (video.paused) begin();
    else { ++request; video.pause(); }
  }
  play.addEventListener('click', togglePlayback);
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? '音を出す' : '消音';
  });
  for (const button of document.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => advance(Number(button.dataset.step)));
  }

  let gesture;
  theater.addEventListener('pointerdown', event => {
    if (holding) return;
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button, input')) return;
    gesture = {id: event.pointerId, x: event.clientX, y: event.clientY};
    theater.setPointerCapture(event.pointerId);
  });
  theater.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dy) > 45 && Math.abs(dy) > 1.3 * Math.abs(dx)) advance(dy < 0 ? 1 : -1);
  });
  theater.addEventListener('lostpointercapture', () => { gesture = null; });
  prologue.querySelector('.skip').addEventListener('click', () => {
    endPrologue();
    play.focus({preventScroll: true});
  });
  replay.addEventListener('click', startPrologue);
  document.addEventListener('keydown', event => {
    if (holding && (event.key === 'Escape' || event.key === 'ArrowDown')) {
      event.preventDefault();
      endPrologue();
      return;
    }
    if (holding) return;
    if (event.target === seek || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!event.repeat) advance(event.key === 'ArrowDown' ? 1 : -1);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (holding) {
      if (document.hidden) { clearTimeout(scenes.timer); scenes.left = Math.max(0, scenes.due - performance.now()); }
      else schedule(scenes.next, scenes.left || 0);
      return;
    }
    if (document.hidden) {
      resumeOnReturn = !video.paused;
      video.pause();
    } else if (resumeOnReturn) {
      resumeOnReturn = false;
      begin();
    }
  });

  video.controls = false;
  video.loop = stories.length === 1;
  document.querySelector('.transport').hidden = false;
  document.querySelector('.sequence').hidden = stories.length < 2;
  updatePlay();
  if (intro) buildScenes(intro.scenes);
  holding = Boolean(intro?.scenes?.length || stories[0].scenes?.length);
  select(0);
  if (holding) { holding = false; startPrologue(); }
})();
