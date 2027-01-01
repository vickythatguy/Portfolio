// A small side player. Sound only ever starts from a click: browsers block it otherwise.
{
  const src = document.currentScript.dataset.src || 'assets/audio/light-jazz.mp3';
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } }
  };
  const box = document.createElement('aside');
  box.className = 'jazz';
  box.setAttribute('aria-label', 'Background music');
  box.innerHTML = `
    <button class="jazz-play" type="button"><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="jazz-text"></span></button>
    <button class="jazz-close" type="button" aria-label="Close music player">×</button>`;
  document.body.append(box);
  const play = box.querySelector('.jazz-play'), text = box.querySelector('.jazz-text');

  const audio = new Audio();
  audio.preload = 'none';
  audio.loop = true;
  audio.volume = 0.45;
  audio.src = src;

  const draw = () => {
    const on = !audio.paused, small = store.get('jazz-small') === '1' && !on;
    box.classList.toggle('on', on);
    box.classList.toggle('small', small);
    text.textContent = on ? 'Pause the jazz' : small ? 'Jazz' : 'This page is nicer with jazz';
    play.setAttribute('aria-label', on ? 'Pause the jazz' : 'Play light jazz');
  };
  const start = () => audio.play().then(() => store.set('jazz-on', '1')).catch(draw);
  play.addEventListener('click', () => {
    if (audio.paused) start();
    else { audio.pause(); store.set('jazz-on', '0'); }
  });
  box.querySelector('.jazz-close').addEventListener('click', () => {
    audio.pause();
    store.set('jazz-on', '0');
    store.set('jazz-small', '1');
    draw();
    play.focus();
  });
  audio.addEventListener('play', draw);
  audio.addEventListener('pause', draw);
  // Carry on from the same spot when moving between pages
  addEventListener('pagehide', () => store.set('jazz-at', audio.currentTime));
  if (store.get('jazz-on') === '1') {
    const at = Number(store.get('jazz-at')) || 0;
    audio.addEventListener('loadedmetadata', () => { audio.currentTime = at; }, { once: true });
    start();
  }
  draw();
}
