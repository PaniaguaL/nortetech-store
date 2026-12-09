require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const TELEGRAM_TIMEOUT_MS = 10000;

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Ruta de verificación de estado (útil para comprobar que el servidor remoto responde)
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    servicio: 'nortetech-store',
    timestamp: new Date().toISOString(),
  });
});

function formatearMoneda(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero.toFixed(2) : '0.00';
}

async function notificarVenta(venta) {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    throw new Error('Faltan las variables de entorno TELEGRAM_TOKEN o TELEGRAM_CHAT_ID.');
  }

  const items = Array.isArray(venta.items) ? venta.items : [];
  const descuentos = Array.isArray(venta.descuentosAplicados) ? venta.descuentosAplicados : [];

  const listaProductos = items
    .map(
      (item) =>
        `• ${String(item.nombre || 'Producto')} (x${Number(item.cantidad) || 1}) — $${formatearMoneda(item.subtotalItem)} MXN`
    )
    .join('\n');

  const listaDescuentos =
    descuentos.length > 0
      ? descuentos
          .map((d) => `  - ${String(d.nombre || 'Promoción')}: -$${formatearMoneda(d.monto)} MXN`)
          .join('\n')
      : '  - Ninguno';

  const fechaMexico = new Date().toLocaleString('es-MX', {
    timeZone: process.env.TZ || 'America/Ojinaga',
  });

  const mensaje = `🛒 NUEVA VENTA REGISTRADA - NorteTech Store
📅 Fecha: ${fechaMexico}

📦 Productos adquiridos:
${listaProductos}

💵 Subtotal: $${formatearMoneda(venta.subtotal)} MXN
🏷️ Promociones aplicadas:
${listaDescuentos}

✅ TOTAL FINAL: $${formatearMoneda(venta.total)} MXN`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS);

  try {
    const respuesta = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: mensaje,
        }),
        signal: controller.signal,
      }
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok || !resultado.ok) {
      throw new Error(resultado.description || 'Error al enviar mensaje a Telegram');
    }

    return resultado;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Tiempo de espera agotado al conectar con la API de Telegram.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

app.post('/api/confirmar-compra', async (req, res) => {
  const venta = req.body;

  if (!venta || !Array.isArray(venta.items) || venta.items.length === 0) {
    return res.status(400).json({
      ok: false,
      mensaje: 'El carrito está vacío o los datos de la venta son inválidos.',
    });
  }

  try {
    await notificarVenta(venta);
    return res.json({
      ok: true,
      mensaje: 'Compra confirmada y notificación enviada exitosamente a Telegram.',
    });
  } catch (error) {
    console.error('Error al notificar en Telegram:', error.message);
    return res.status(502).json({
      ok: false,
      mensaje: `La compra se registró localmente, pero falló la notificación a Telegram: ${error.message}`,
    });
  }
});

// Fallback para rutas estáticas no encontradas
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    mensaje: 'Recurso no encontrado.',
  });
});

app.listen(PORT, () => {
  console.log(`Servidor NorteTech Store activo en el puerto ${PORT}`);
});