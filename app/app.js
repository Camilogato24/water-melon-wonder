const products = document.querySelector('#products');
const status = document.querySelector('#status');
const count = document.querySelector('#count');
const retry = document.querySelector('#retry');
const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'USD' });

async function loadProducts() {
  status.textContent = 'Cargando productos…';
  retry.hidden = true;
  products.replaceChildren();
  count.textContent = '';
  try {
    const response = await fetch('/api/productos');
    if (!response.ok) throw new Error('Error de conexión');
    const items = await response.json();
    if (!Array.isArray(items)) throw new Error('Respuesta inesperada');
    for (const item of items) {
      const card = document.createElement('article'); card.className = 'card';
      const imageBox = document.createElement('div'); imageBox.className = 'image-box';
      const image = document.createElement('img');
      try { const url = new URL(item.image); if (url.protocol === 'https:') image.src = url.href; } catch {}
      image.alt = ''; image.loading = 'lazy'; imageBox.append(image);
      const info = document.createElement('div'); info.className = 'info';
      const category = document.createElement('p'); category.className = 'category'; category.textContent = item.category || 'Producto';
      const title = document.createElement('h3'); title.textContent = item.title || 'Producto';
      const price = document.createElement('p'); price.className = 'price'; price.textContent = typeof item.price === 'number' ? money.format(item.price) : 'Precio no disponible';
      // Add the "Añadir al carrito" button
      const buttom = document.createElement('button');
      buttom.textContent = 'ver producto';
      buttom.addEventListener('click', () => {
        window.openModal(item.id);
      });
      info.append(category, title, price, buttom);
      card.append(imageBox, info);
      products.append(card);

    }
    status.textContent = items.length ? '' : 'No hay productos disponibles.';
    count.textContent = `${items.length} productos`;
  } catch {
    status.textContent = 'No pudimos cargar los productos. Revisa tu conexión e inténtalo de nuevo.';
    retry.hidden = false;
  }
}
retry.addEventListener('click', loadProducts);
loadProducts();
