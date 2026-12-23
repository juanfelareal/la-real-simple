// LA REAL — Curso de IA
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

/* Video: la portada tapa los controles hasta que la persona le da play. */
(function(){
  var v=document.getElementById('vsl'),b=document.getElementById('vsl-play');
  if(!v||!b)return;
  v.controls=false;
  b.addEventListener('click',function(){b.hidden=true;v.controls=true;v.play();v.focus()});
  v.addEventListener('play',function(){b.hidden=true;v.controls=true});
  v.addEventListener('ended',function(){v.load();v.controls=false;b.hidden=false});
})();
