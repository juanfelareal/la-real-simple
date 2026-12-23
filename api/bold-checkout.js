// LA REAL — firma los pagos del Botón de pagos de Bold.
// El precio vive aquí, no en la página: el navegador solo dice qué producto quiere.
// Variables en Vercel: BOLD_IDENTITY_KEY (pública) y BOLD_SECRET_KEY (secreta), las dos del mismo ambiente.
const crypto = require('crypto');

const PRODUCTS = {
  mentoria: { amount: '2000', currency: 'USD', description: 'Mentoría para agencias y traffickers' },
  academia: { amount: '3500000', currency: 'COP', description: 'Mentoría para marcas' },
  taller: { amount: '97', currency: 'USD', description: 'Taller de IA para ecommerce' },
};

const PAUSED = true;

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  // Cobro en pausa en el sitio en vivo hasta que Bold confirme el pago de prueba. Para activarlo: PAUSED = false.
  const off = PAUSED && process.env.VERCEL_ENV === 'production';
  const apiKey = off ? '' : (process.env.BOLD_IDENTITY_KEY || '').trim();
  const secret = off ? '' : (process.env.BOLD_SECRET_KEY || '').trim();
  // La página pregunta si el pago está listo. Las variables nuevas entran con el siguiente despliegue.
  if (req.method === 'GET') return res.status(200).json({ ready: Boolean(apiKey && secret) });
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Método no permitido' }); }

  const id = req.body && req.body.product;
  const product = typeof id === 'string' && Object.hasOwn(PRODUCTS, id) ? PRODUCTS[id] : null;
  if (!product) return res.status(400).json({ error: 'Producto no válido' });

  if (!apiKey || !secret) return res.status(503).json({ error: 'El pago en línea no está disponible' });

  const orderId = `${id}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const integritySignature = crypto.createHash('sha256').update(orderId + product.amount + product.currency + secret).digest('hex');
  return res.status(200).json({ orderId, apiKey, integritySignature, ...product });
};
