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
