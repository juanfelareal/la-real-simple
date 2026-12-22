// LA REAL — portada: P&L diario, gráficas, comparador y videos
(() => {
  const $ = (s) => document.querySelector(s);

  // Orbit: cierre de un día, de la venta a la utilidad
  const money = (v) => {
    const a = Math.abs(v);
    return (v < 0 ? '-$' : '$') + (a >= 999500 ? `${(a / 1e6).toFixed(2).replace('.', ',')}M` : `${Math.round(a / 1000)} mil`);
  };
  const words = (v) => {
    const a = Math.abs(v);
    return a >= 999500 ? `$${(a / 1e6).toFixed(1).replace('.', ',')} millones` : `$${Math.round(a / 1000)} mil`;
  };
  const days = [...document.querySelectorAll('.pick button')];
  const close = (b) => {
    const p = JSON.parse(b.dataset.d);
    days.forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#say').textContent = p.u < 0
      ? `El ${p.w} ${p.d} vendiste ${words(p.v)} y perdiste ${words(p.u)}.`
      : `El ${p.w} ${p.d} vendiste ${words(p.v)} y te quedaron ${words(p.u)}.`;
    const pc = (n) => (n / p.v) * 100;
    let left = 100;
    const cost = (name, v) => { left -= pc(v); return `<div style="--l:${Math.max(0, left)};--w:${Math.min(pc(v), 100)}"><dt>${name}</dt><dd>-${money(v)}</dd></div>`; };
    $('#fall').innerHTML = `<div class="t" style="--l:0;--w:100"><dt>Venta sin IVA, ${p.o} pedidos</dt><dd>${money(p.v)}</dd></div>`
      + cost('Costo del producto', p.c) + cost('Envío y empaque', p.e) + cost('Pasarela y comisión de Shopify', p.g) + cost('Pauta en Meta', p.a)
      + `<div class="u${p.u < 0 ? ' neg' : ''}" style="--l:0;--w:${Math.abs(pc(p.u))}"><dt>Utilidad de la operación</dt><dd>${money(p.u)}</dd></div>`;
  };
  days.forEach((b) => b.addEventListener('click', () => close(b)));
  close(days[days.length - 1]);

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
  $('#ba-r').addEventListener('input', (e) => $('#ba').style.setProperty('--x', `${e.target.value}%`));

  // Línea de tiempo: el trazo avanza hasta el centro de la pantalla
  const tl = $('#tl');
  if (tl && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    let queued = false;
    const draw = () => {
      queued = false;
      const r = tl.getBoundingClientRect();
      tl.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height)).toFixed(4));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  }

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

  // Totales de 2026: suben hasta la cifra real la primera vez que se ven
  const total = $('#total');
  if (total && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      for (const el of total.querySelectorAll('[data-n]')) {
        const n = +el.dataset.n;
        const end = el.textContent;
        const t0 = performance.now();
        const step = t => {
          const k = Math.min(1, Math.max(0, (t - t0) / 1600));
          el.textContent = k < 1 ? (end[0] === '$' ? '$' : '') + Math.round(n * (1 - (1 - k) ** 4)).toLocaleString('es-CO') : end;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: .4 });
    io.observe(total);
  }

  // Mentoría: el servidor firma el pedido y Bold cobra
  const pay = $('#m-pay');
  const msg = $('#m-msg');
  const bold = () => new Promise((ok, fail) => {
    if (window.BoldCheckout) { ok(); return; }
    const s = document.createElement('script');
    s.src = 'https://checkout.bold.co/library/boldPaymentButton.js';
    s.onload = () => (window.BoldCheckout ? ok() : fail(new Error()));
    s.onerror = () => { s.remove(); fail(new Error()); };
    document.head.append(s);
  });
  // El botón de pago solo aparece cuando el servidor ya tiene las llaves de Bold
  fetch('/api/bold-checkout').then((r) => (r.ok ? r.json() : {})).then(({ ready }) => {
    if (!ready) return;
    $('#m-ask').hidden = true;
    pay.hidden = $('#m-bold').hidden = false;
  }).catch(() => {});
  pay.addEventListener('click', async () => {
    pay.disabled = true;
    msg.textContent = 'Abriendo el pago…';
    try {
      const [r] = await Promise.all([
        fetch('/api/bold-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ product: 'mentoria' }) }),
        bold(),
      ]);
      if (!r.ok) throw new Error();
      const order = await r.json();
      new window.BoldCheckout({ ...order, redirectionUrl: `${location.origin}/` }).open();
      msg.textContent = '';
    } catch {
      msg.textContent = 'No pudimos abrir el pago. Intenta de nuevo o escríbenos por WhatsApp.';
    }
    pay.disabled = false;
  });
  // Al volver de Bold. El estado de la URL es informativo: el pago se confirma en el panel de Bold.
  const back = new URLSearchParams(location.search);
  if ((back.get('bold-order-id') || '').startsWith('mentoria-')) {
    msg.textContent = {
      approved: `Bold reportó tu pago como aprobado. Guarda tu número de pedido: ${back.get('bold-order-id')}.`,
      rejected: 'Bold no aprobó el pago. Puedes intentarlo de nuevo.',
      failed: 'El pago no se completó. Puedes intentarlo de nuevo.',
    }[back.get('bold-tx-status')] || 'Tu pago está en proceso. Bold te avisa cuando se confirme.';
    $('#mentoria').scrollIntoView();
  }

  // La Academia se anuncia hasta el día en que inicia
  if (new Date() > new Date('2027-01-15T23:59:59-05:00')) $('#academia').remove();
})();
