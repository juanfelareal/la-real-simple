// LA REAL — páginas de un solo servicio: barra, gráficas, comparador, videos y correos
(() => {
  const $ = (s) => document.querySelector(s);

  // Barra de celular: aparece cuando el botón de la portada sale de pantalla
  const heroWatch = new IntersectionObserver(([e]) => { $('#bar').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0); });
  heroWatch.observe($('.hero .ctas'));

  // Gráficas: el dato de cada barra se lee arriba al pasar el cursor o el dedo
  document.querySelectorAll('[data-ch]').forEach((ch) => {
    const plot = ch.querySelector('.plot');
    const out = ch.querySelector('[data-out]');
    const base = out.textContent;
    const at = (e) => {
      const box = plot.getBoundingClientRect();
      const n = Math.floor(((e.clientX - box.left) / box.width) * plot.children.length);
      const bar = plot.children[Math.max(0, Math.min(plot.children.length - 1, n))];
      plot.classList.add('on');
      [...plot.children].forEach((b) => b.classList.toggle('at', b === bar));
      out.textContent = bar.dataset.r;
    };
    plot.addEventListener('pointermove', at);
    plot.addEventListener('pointerdown', at);
    plot.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { plot.classList.remove('on'); out.textContent = base; } });
  });

  // Antes y después
  $('#ba-r')?.addEventListener('input', (e) => $('#ba').style.setProperty('--x', `${e.target.value}%`));

  // Videos: solo se descargan cuando la persona los toca
  document.querySelectorAll('.vid').forEach((b) => b.addEventListener('click', () => {
    let v = b.querySelector('video');
    const label = b.querySelector('span');
    if (!v) {
      v = document.createElement('video');
      v.src = b.dataset.v; v.loop = true; v.playsInline = true; v.poster = b.querySelector('img').src;
      b.querySelector('img').replaceWith(v);
      v.addEventListener('play', () => { label.textContent = 'Pausar'; });
      v.addEventListener('pause', () => { label.textContent = 'Ver video'; });
    }
    if (v.paused) {
      document.querySelectorAll('.vid video').forEach((o) => o !== v && o.pause());
      v.play().catch(() => {});
    } else v.pause();
  }));

  // Carrusel de la portada: los videos visibles corren sin sonido; al tocar uno, suena solo ese
  const reel = $('#reel');
  if (reel) {
    const cards = [...reel.children], nav = $('#reel-nav'), stop = nav.querySelector('[data-stop]');
    const [prev, next] = nav.querySelectorAll('[data-go]');
    let held = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const seen = new Set();
    const video = (b) => {
      let v = b.querySelector('video');
      if (!v) {
        const img = b.querySelector('img');
        v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.poster = img.src; v.src = b.dataset.v;
        img.replaceWith(v);
      }
      return v;
    };
    const mute = (b) => { b.setAttribute('aria-pressed', 'false'); const v = b.querySelector('video'); if (v) v.muted = true; };
    const run = () => {
      stop.textContent = held ? 'Reproducir' : 'Pausar';
      cards.forEach((b) => { if (seen.has(b) && !held) video(b).play().catch(() => {}); else b.querySelector('video')?.pause(); });
    };
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else { seen.delete(e.target); mute(e.target); } });
      run();
    }, { threshold: .5 });
    cards.forEach((b) => io.observe(b));
    reel.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      cards.forEach(mute);
      if (!on) return;
      const v = video(b);
      b.setAttribute('aria-pressed', 'true');
      v.muted = false; v.currentTime = 0;
      seen.add(b); held = false; run();
    });
    stop.addEventListener('click', () => { held = !held; run(); });
    nav.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) reel.scrollBy({ left: b.dataset.go * reel.clientWidth * .75, behavior: 'smooth' }); });
    const sync = () => { prev.disabled = reel.scrollLeft < 4; next.disabled = reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 4; };
    reel.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    sync();
  }

  if (!$('#mails')) return;

  // Correos: flechas en el computador; al tocar uno se abre completo
  const mails = $('#mails'), nav = $('#mails-nav'), full = $('#full');
  const list = [...mails.querySelectorAll('button')], pic = $('#full img');
  const [prev, next] = nav.querySelectorAll('button');
  const sync = () => { prev.disabled = mails.scrollLeft < 4; next.disabled = mails.scrollLeft + mails.clientWidth >= mails.scrollWidth - 4; };
  nav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) mails.scrollBy({ left: b.dataset.go * mails.clientWidth * .75, behavior: 'smooth' }); });
  mails.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
  let at = 0;
  const open = (n) => {
    at = (n + list.length) % list.length;
    const b = list[at];
    pic.removeAttribute('src');
    pic.width = 900; pic.height = b.dataset.h; pic.alt = b.querySelector('img').alt; pic.src = b.dataset.mail;
    $('#full-t').innerHTML = b.querySelector('span').innerHTML;
    $('.full-in').scrollTop = 0;
  };
  list.forEach((b, n) => b.addEventListener('click', () => { open(n); full.showModal(); document.documentElement.style.overflow = 'hidden'; }));
  full.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  full.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (e.target === full || (b && 'x' in b.dataset)) full.close();
    else if (b) open(at + +b.dataset.go);
  });
  full.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') open(at + 1); if (e.key === 'ArrowLeft') open(at - 1); });
})();
