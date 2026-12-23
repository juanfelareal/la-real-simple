// LA REAL — Taller de IA: el bloque de ejemplo de la portada
{
  const kit = document.getElementById('kit');
  const btn = document.getElementById('kit-btn');
  const envio = document.getElementById('kit-envio');
  const paint = () => {
    const pick = kit.querySelector('input:checked');
    btn.textContent = `Agregar ${pick.value} por ${pick.closest('label').querySelector('b').textContent}`;
    envio.textContent = pick.value === '1' ? 'Lleva una más y el envío es gratis.' : 'Tu envío es gratis.';
  };
  kit.addEventListener('change', paint);
  kit.addEventListener('submit', (e) => { e.preventDefault(); btn.textContent = 'Así se ve en tu tienda'; });
  paint();
}

/* Chat de la portada: muestra pedidos sencillos y responde. Sin JS queda la primera conversación. */
(function(){
  var box=document.getElementById('chat'),log=document.getElementById('chat-log');
  if(!box||!log)return;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,timers=[];
  var btns=[].slice.call(box.querySelectorAll('button[data-q]'));
  function p(c,t){var e=document.createElement('p');e.className=c;if(t)e.textContent=t;return e}
  function play(b){
    timers.forEach(clearTimeout);timers=[];
    btns.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    log.textContent='';log.appendChild(p('me in',b.dataset.q));
    function reply(){
      var a=p('ai');
      b.dataset.a.split(' ').forEach(function(w,i){
        var s=document.createElement('span');s.className='w';s.textContent=w+' ';s.style.animationDelay=i*70+'ms';a.appendChild(s)});
      log.appendChild(a);
    }
    if(calm)return reply();
    timers.push(setTimeout(function(){
      var d=document.createElement('div');d.className='dots';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i><i></i><i></i>';log.appendChild(d);
      timers.push(setTimeout(function(){d.remove();reply()},900));
    },500));
  }
  btns.forEach(function(b){b.addEventListener('click',function(){play(b)})});
  if(!calm)play(btns[0]);
})();
