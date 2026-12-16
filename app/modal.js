const modal = document.querySelector('#modal');

async function openModal(productId) {
  try {
    const response = await fetch(`/api/productos/${productId}`);
    if (!response.ok) throw new Error('Producto no encontrado');

    const product = await response.json();
    document.querySelector('#modal-title').textContent = product.title;
    document.querySelector('#modal-price').textContent = `$${product.price}`;

    modal.hidden = false;
  } catch (error) {
    alert(error.message);
  }
}

window.openModal = openModal;

document.querySelector('#close')
  .addEventListener('click', () => {
    modal.hidden = true;
  });

modal.addEventListener('click', event => {
  if (event.target === modal) {
    modal.hidden = true;
  }
});
