// LA REAL — Academia y Mentoría: pago con Bold, calculadora y detalles de la página
(() => {
  const $ = (s, r = document) => r.querySelector(s);

  // Pago: el servidor firma el pedido y Bold cobra. En la Academia, sin llaves en el servidor queda el botón de WhatsApp.
  const bold = () => new Promise((ok, fail) => {
    if (window.BoldCheckout) { ok(); return; }
    const s = document.createElement('script');
    s.src = 'https://checkout.bold.co/library/boldPaymentButton.js';
    s.onload = () => (window.BoldCheckout ? ok() : fail(new Error()));
    s.onerror = () => { s.remove(); fail(new Error()); };
    document.head.append(s);
  });
  const box = $('[data-pago]');
  const product = box.dataset.pago;
  const pay = $('[data-pay]', box);
  const msg = $('[data-msg]', box);
  // Inscripciones de la Academia: hasta que inicia el grupo fundador
  const START = new Date('2027-01-15T10:00:00-05:00');
  const closed = product === 'academia' && new Date() > START;

  const ask = $('[data-ask]', box);
  if (ask && !closed) {
    fetch('/api/bold-checkout').then((r) => (r.ok ? r.json() : {})).then(({ ready }) => {
      if (!ready) return;
      ask.hidden = true;
      pay.hidden = $('[data-fine]', box).hidden = false;
    }).catch(() => {});
  }
  pay.addEventListener('click', async () => {
    pay.disabled = true;
    msg.textContent = 'Abriendo el pago…';
    try {
      const [r] = await Promise.all([
        fetch('/api/bold-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ product }) }),
        bold(),
      ]);
      if (!r.ok) throw new Error();
      const order = await r.json();
      window.fbq && fbq('track', 'InitiateCheckout', { content_name: product });
      new window.BoldCheckout({ ...order, redirectionUrl: location.origin + location.pathname }).open();
      msg.textContent = '';
    } catch {
      msg.textContent = `No pudimos abrir el pago. Intenta de nuevo en unos minutos${ask ? ' o escríbenos por WhatsApp' : ''}.`;
    }
    pay.disabled = false;
  });
  // Al volver de Bold. El estado de la URL es informativo: el pago se confirma en el panel de Bold.
  const back = new URLSearchParams(location.search);
  if ((back.get('bold-order-id') || '').startsWith(`${product}-`)) {
    msg.textContent = {
      approved: `Bold reportó tu pago como aprobado. Guarda tu número de pedido: ${back.get('bold-order-id')}.`,
      rejected: 'Bold no aprobó el pago. Puedes intentarlo de nuevo.',
      failed: 'El pago no se completó. Puedes intentarlo de nuevo.',
    }[back.get('bold-tx-status')] || 'Tu pago está en proceso. Bold te avisa cuando se confirme.';
    $('#precio').scrollIntoView();
  }

  // Academia: días que faltan, o aviso de que el grupo ya empezó
  const days = $('[data-days]');
  if (days) {
    if (closed) {
      document.querySelectorAll('[data-open]').forEach((e) => e.remove());
      days.textContent = 'Este grupo ya empezó. Escríbenos y te contamos del próximo.';
      ask.textContent = 'Preguntar por el próximo grupo';
    } else {
      const n = Math.ceil((START - Date.now()) / 86400000);
      days.textContent = n === 1 ? 'Falta 1 día para empezar.' : `Faltan ${n} días para empezar.`;
    }
  }

  // Mentoría: cuánto deja un cliente
  const calc = $('#calc');
  if (calc) {
    const cop = (v) => `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('es-CO')}`;
    const val = (k) => +$(`[data-i=${k}]`, calc).value;
    const run = () => {
      const fee = val('fee'), hrs = val('hrs'), cost = val('cost');
      const spend = hrs * cost, left = fee - spend, pct = Math.round((left / fee) * 100);
      $('[data-o=fee]', calc).textContent = cop(fee);
      $('[data-o=hrs]', calc).textContent = `${hrs} horas`;
      $('[data-o=cost]', calc).textContent = cop(cost);
      $('[data-r=fee]', calc).textContent = cop(fee);
      $('[data-r=cost]', calc).textContent = cop(-spend);
      $('[data-r=left]', calc).textContent = cop(left);
      $('[data-m]', calc).style.width = `${Math.max(0, pct)}%`;
      $('[data-say]', calc).textContent = left > 0 ? `De cada $100 que le cobras, te quedan $${pct}.`
        : left === 0 ? 'Con este cliente trabajas y no te queda nada.' : `Este cliente te cuesta ${cop(-left)} al mes.`;
    };
    calc.addEventListener('input', run);
    run();
  }

  // Gráfica: el dato de cada barra al pasar el cursor o el dedo
  document.querySelectorAll('[data-ch]').forEach((ch) => {
    const plot = $('.plot', ch), out = $('[data-out]', ch), base = out.textContent;
    const at = (e) => {
      const b = plot.getBoundingClientRect();
      const n = Math.floor(((e.clientX - b.left) / b.width) * plot.children.length);
      const bar = plot.children[Math.max(0, Math.min(plot.children.length - 1, n))];
      plot.classList.add('on');
      [...plot.children].forEach((x) => x.classList.toggle('at', x === bar));
      out.textContent = bar.dataset.r;
    };
    plot.addEventListener('pointermove', at);
    plot.addEventListener('pointerdown', at);
    plot.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { plot.classList.remove('on'); out.textContent = base; } });
  });

  // Barra de celular y trazo de la línea de tiempo
  new IntersectionObserver(([e]) => { $('#bar').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0); }).observe($('.hero .ctas'));
  const tl = $('#tl');
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    let q = false;
    const draw = () => { q = false; const r = tl.getBoundingClientRect(); tl.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height)).toFixed(4)); };
    const ask = () => { if (!q) { q = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    draw();
  }
})();
