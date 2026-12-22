// LA REAL — portada: vitrina de marcas, comparador, videos y calculadora de plan
(() => {
  const $ = (s) => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Vitrina: el fondo toma el color de cada marca. Rota sola hasta que la persona elige una.
  const hero = $('#hero');
  const sets = [...document.querySelectorAll('.set')];
  const tabs = [...document.querySelectorAll('#tabs button')];
  let cur = 0;
  const load = (s) => s.querySelectorAll('[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  const show = (n) => {
    cur = n;
    load(sets[n]);
    sets.forEach((s, i) => s.classList.toggle('on', i === n));
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === n));
    hero.style.setProperty('--g', sets[n].dataset.g);
    hero.style.setProperty('--f', sets[n].dataset.f);
  };
  let seen = true;
  let timer = calm ? 0 : setInterval(() => { if (seen && !document.hidden) show((cur + 1) % sets.length); }, 5000);
  const stop = () => { clearInterval(timer); };
  tabs.forEach((t, i) => t.addEventListener('click', () => { stop(); show(i); }));
  tabs.forEach((t) => t.addEventListener('focus', () => { if (t.matches(':focus-visible')) stop(); }));
  addEventListener('load', () => setTimeout(() => sets.forEach(load), 1200));

  // Barra de celular: aparece cuando el botón de la portada sale de pantalla
  const heroWatch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; $('#bar').classList.toggle('on', !e.isIntersecting); });
  heroWatch.observe(hero);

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
  $('#ba-r').addEventListener('input', (e) => $('#ba').style.setProperty('--x', `${e.target.value}%`));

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

  // Calculadora
  const boxes = [...document.querySelectorAll('.opt input')];
  const by = (k) => boxes.find((b) => b.dataset.k === k);
  const EXCLUSIVE = [boxes.filter((b) => b.dataset.k === 't'), ['p1', 'p2', 'p3'].map(by), ['v1', 'v2'].map(by)];
  const PARTNER = ['opt', 'p1', 'v1', 'ec']; // lo que incluye Growth Partner
  const cop = (n) => `$${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  const usd = (n) => `US$${String(Math.round(n / 3000)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  const line = (big, small) => `<div><strong>${big}</strong><span>${small}</span></div>`;

  function update() {
    const on = boxes.filter((b) => b.checked);
    const sum = (t) => on.filter((b) => b.dataset.t === t).reduce((a, b) => a + Number(b.dataset.p), 0);
    const once = sum('u');
    const month = sum('m');
    const partner = PARTNER.every((k) => by(k).checked);
    const allFour = by('opt').checked && by('ec').checked && EXCLUSIVE[1].some((b) => b.checked) && EXCLUSIVE[2].some((b) => b.checked);

    $('#s-t').textContent = partner ? 'Growth Partner' : 'Tu plan';
    $('#s-l').innerHTML = on.length
      ? on.map((b) => { const p = cop(b.dataset.p); return `<li><span>${b.dataset.n}</span><span>${partner && b.dataset.t === 'm' ? `<s>${p}</s>` : p}</span></li>`; }).join('')
      : '<li><span>Marca una opción para ver el precio.</span></li>';

    let total = '';
    if (partner) total += line(cop(7000000), `más IVA al mes, más 5% de la venta neta · ${usd(7000000)}. Por separado: <s>${cop(month)}</s>`);
    else if (month) total += line(cop(month), `más IVA al mes · ${usd(month)}`);
    if (once) total += line(cop(once), `más IVA, una sola vez · ${usd(once)}`);
    $('#s-n').innerHTML = total;

    const gp = $('#s-g');
    if (partner) gp.innerHTML = 'Los cuatro servicios con un solo equipo. Incluye el análisis de cuánto te queda por cada venta, valorado en $2.000.000. <a class="link" href="servicios/growth-partner">Ver Growth Partner</a>';
    else if (allFour) gp.textContent = 'Con este volumen, el valor de Growth Partner te lo confirmamos en la llamada.';
    else gp.innerHTML = 'Los cuatro servicios juntos cuestan $7.000.000 + IVA al mes, más 5% de la venta neta. Por separado: $12.500.000. <button type="button" id="s-p">Ver Growth Partner en mi plan</button>';
    $('#s-p')?.addEventListener('click', () => { boxes.forEach((b) => { b.checked = PARTNER.includes(b.dataset.k); }); update(); });

    const names = on.filter((b) => !(partner && b.dataset.t === 'm')).map((b) => b.dataset.n);
    if (partner) names.unshift('Growth Partner');
    $('#s-b').dataset.book = names.join(' + ') || 'No sé qué servicio necesito';
  }
  boxes.forEach((b) => b.addEventListener('change', () => {
    if (b.checked) EXCLUSIVE.filter((g) => g.includes(b)).flat().forEach((o) => { if (o !== b) o.checked = false; });
    update();
  }));
  update();

  // La Academia se anuncia hasta el día en que inicia
  if (new Date() > new Date('2027-01-15T23:59:59-05:00')) $('#academia').remove();
})();
