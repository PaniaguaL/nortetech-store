const productos = [
  {
    id: 1,
    nombre: 'Audífonos Studio Pro ANC',
    precio: 1200,
    categoria: 'audio',
    promoTag: '20% OFF Audio',
    descripcion: 'Cancelación activa de ruido y batería de 35 horas.',
    imagen: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    nombre: 'Bocina Bluetooth Pulse',
    precio: 850,
    categoria: 'audio',
    promoTag: '20% OFF Audio',
    descripcion: 'Sonido 360° resistente a salpicaduras IPX7.',
    imagen: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    nombre: 'Cable USB-C Trenzado 2m',
    precio: 220,
    categoria: '2x1',
    promoTag: 'Aplica 2×1',
    descripcion: 'Carga rápida de 100W con recubrimiento de nylon.',
    imagen: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 4,
    nombre: 'Adaptador Hub USB-C 6 en 1',
    precio: 540,
    categoria: '2x1',
    promoTag: 'Aplica 2×1',
    descripcion: 'HDMI 4K, 3 puertos USB 3.0 y lector de tarjetas SD.',
    imagen: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 5,
    nombre: 'Teclado Mecánico RGB 75%',
    precio: 1450,
    categoria: 'perifericos',
    promoTag: 'Suma p/ Bono $2,000',
    descripcion: 'Switches táctiles hot-swappable y retroiluminación.',
    imagen: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 6,
    nombre: 'Mouse Ergonómico Inalámbrico',
    precio: 680,
    categoria: 'perifericos',
    promoTag: 'Suma p/ Bono $2,000',
    descripcion: 'Sensor óptico de 16,000 DPI y conexión dual.',
    imagen: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80',
  },
];

let carrito = [];
let enviandoCompra = false;

const productGrid = document.getElementById('product-grid');
const cartItemsContainer = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const subtotalEl = document.getElementById('subtotal-amount');
const discountsContainer = document.getElementById('discounts-breakdown');
const totalEl = document.getElementById('total-amount');
const btnConfirmar = document.getElementById('btn-confirmar');
const statusMessage = document.getElementById('status-message');

// Renderizar catálogo
function renderizarCatalogo() {
  productGrid.innerHTML = productos
    .map(
      (prod, index) => `
      <article class="product-card" style="animation-delay: ${index * 0.08}s">
        <div class="product-img-wrapper">
          <span class="promo-tag">${prod.promoTag}</span>
          <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy" />
        </div>
        <div class="product-info">
          <h3>${prod.nombre}</h3>
          <p class="product-desc">${prod.descripcion}</p>
          <div class="product-footer">
            <span class="price">$${prod.precio.toFixed(2)}</span>
            <button class="btn-add" onclick="agregarAlCarrito(${prod.id})">
              + Agregar
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

// Agregar producto
function agregarAlCarrito(idProducto) {
  const producto = productos.find((p) => p.id === idProducto);
  if (!producto) return;

  const itemExistente = carrito.find((item) => item.id === idProducto);
  if (itemExistente) {
    itemExistente.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      categoria: producto.categoria,
      cantidad: 1,
    });
  }

  ocultarMensajeEstado();
  actualizarCarrito();
}

// Cambiar cantidad (+1 o -1)
function cambiarCantidad(idProducto, delta) {
  const item = carrito.find((i) => i.id === idProducto);
  if (!item) return;

  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito = carrito.filter((i) => i.id !== idProducto);
  }

  ocultarMensajeEstado();
  actualizarCarrito();
}

// Eliminar producto por completo
function eliminarDelCarrito(idProducto) {
  carrito = carrito.filter((i) => i.id !== idProducto);
  ocultarMensajeEstado();
  actualizarCarrito();
}

// Cálculo de totales y las 3 ofertas
function calcularTotalesYPromociones() {
  let subtotal = 0;
  let descuentoAudio20 = 0;
  let descuento2x1 = 0;
  let descuentoMontoMinimo = 0;

  carrito.forEach((item) => {
    const subtotalItem = item.precio * item.cantidad;
    subtotal += subtotalItem;

    // OFERTA 1: 20% de descuento porcentual en categoría 'audio'
    if (item.categoria === 'audio') {
      descuentoAudio20 += subtotalItem * 0.2;
    }

    // OFERTA 2: Promoción 2x1 en categoría '2x1' (por cada 2 unidades iguales, 1 es gratis)
    if (item.categoria === '2x1' && item.cantidad >= 2) {
      const unidadesGratis = Math.floor(item.cantidad / 2);
      descuento2x1 += unidadesGratis * item.precio;
    }
  });

  // OFERTA 3: Descuento fijo de $250 MXN si el subtotal >= $2,000 MXN
  if (subtotal >= 2000) {
    descuentoMontoMinimo = 250;
  }

  const descuentosAplicados = [];
  if (descuentoAudio20 > 0) {
    descuentosAplicados.push({
      nombre: 'Oferta 1 (20% OFF en Audio)',
      monto: descuentoAudio20,
    });
  }
  if (descuento2x1 > 0) {
    descuentosAplicados.push({
      nombre: 'Oferta 2 (Promoción 2×1)',
      monto: descuento2x1,
    });
  }
  if (descuentoMontoMinimo > 0) {
    descuentosAplicados.push({
      nombre: 'Oferta 3 (Bono compra ≥ $2,000)',
      monto: descuentoMontoMinimo,
    });
  }

  const totalDescuentos = descuentosAplicados.reduce((acc, d) => acc + d.monto, 0);
  const total = Math.max(0, subtotal - totalDescuentos);

  return {
    subtotal,
    descuentosAplicados,
    totalDescuentos,
    total,
  };
}

// Actualizar UI del carrito
function actualizarCarrito() {
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  cartCountEl.textContent = totalUnidades;

  if (carrito.length === 0) {
    cartItemsContainer.innerHTML =
      '<p class="empty-msg">Tu carrito está vacío. Agrega productos del catálogo.</p>';
    subtotalEl.textContent = '$0.00 MXN';
    discountsContainer.innerHTML = '';
    totalEl.textContent = '$0.00 MXN';
    btnConfirmar.disabled = true;
    return;
  }

  cartItemsContainer.innerHTML = carrito
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-details">
          <h4>${item.nombre}</h4>
          <span>$${item.precio.toFixed(2)} c/u · Subtotal: $${(
            item.precio * item.cantidad
          ).toFixed(2)}</span>
        </div>
        <div class="cart-controls">
          <button class="qty-btn" onclick="cambiarCantidad(${item.id}, -1)" aria-label="Disminuir">-</button>
          <span>${item.cantidad}</span>
          <button class="qty-btn" onclick="cambiarCantidad(${item.id}, 1)" aria-label="Aumentar">+</button>
          <button class="remove-btn" onclick="eliminarDelCarrito(${item.id})" title="Quitar artículo">✕</button>
        </div>
      </div>
    `
    )
    .join('');

  const resumen = calcularTotalesYPromociones();

  subtotalEl.textContent = `$${resumen.subtotal.toFixed(2)} MXN`;

  discountsContainer.innerHTML = resumen.descuentosAplicados
    .map(
      (d) => `
      <div class="discount-item">
        <span>${d.nombre}</span>
        <span>-$${d.monto.toFixed(2)}</span>
      </div>
    `
    )
    .join('');

  totalEl.textContent = `$${resumen.total.toFixed(2)} MXN`;
  btnConfirmar.disabled = enviandoCompra;
}

function mostrarMensajeEstado(texto, tipo) {
  statusMessage.textContent = texto;
  statusMessage.className = `status-message ${tipo}`;
}

function ocultarMensajeEstado() {
  statusMessage.className = 'status-message';
  statusMessage.textContent = '';
}

// Confirmar compra y notificar a Node.js -> Telegram
btnConfirmar.addEventListener('click', async () => {
  if (carrito.length === 0 || enviandoCompra) return;

  enviandoCompra = true;
  const resumen = calcularTotalesYPromociones();

  const payloadVenta = {
    items: carrito.map((item) => ({
      nombre: item.nombre,
      cantidad: item.cantidad,
      precioUnitario: item.precio,
      subtotalItem: item.precio * item.cantidad,
    })),
    subtotal: resumen.subtotal,
    descuentosAplicados: resumen.descuentosAplicados,
    total: resumen.total,
  };

  btnConfirmar.disabled = true;
  mostrarMensajeEstado('Procesando compra simulada y enviando alerta a Telegram...', 'loading');

  try {
    // Ruta relativa: funciona tanto en http://localhost:3000 como en https://tu-app.onrender.com
    const response = await fetch('/api/confirmar-compra', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payloadVenta),
    });

    const data = await response.json();

    if (response.ok && data.ok) {
      mostrarMensajeEstado(`✅ ${data.mensaje}`, 'success');
      carrito = [];
      enviandoCompra = false;
      actualizarCarrito();
    } else {
      mostrarMensajeEstado(`⚠️ ${data.mensaje || 'Error al confirmar la compra.'}`, 'error');
      enviandoCompra = false;
      btnConfirmar.disabled = false;
    }
  } catch (error) {
    mostrarMensajeEstado(
      '❌ No se pudo conectar con el servidor. Verifica que la aplicación esté en línea.',
      'error'
    );
    enviandoCompra = false;
    btnConfirmar.disabled = false;
  }
});

// Inicializar
renderizarCatalogo();
actualizarCarrito();