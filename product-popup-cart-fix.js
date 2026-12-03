(() => {
  'use strict';

  const CART_KEY = 'shift-gh-cart-v2';
  const $ = (selector, root = document) => root.querySelector(selector);

  // Add the selected garment to local storage but leave the product popup open
  // state independent from the bag drawer. Opening the bag remains an explicit action.
  document.addEventListener('click', (event) => {
    const addButton = event.target.closest('#modalAdd');
    if (!addButton) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const name = ($('#modalName')?.textContent || '').trim();
    const productButton = [...document.querySelectorAll('#productGrid [data-open]')].find((button) => {
      const cardName = button.closest('.product-card')?.querySelector('.product-name')?.textContent.trim();
      return cardName === name;
    });
    const id = productButton?.dataset.open;
    const size = $('#modalSizes [data-size].selected')?.dataset.size;
    const productColor = productButton?.closest('.product-card')?.querySelector('.card-meta + p')?.textContent.trim() || 'Not specified';
    const quantity = Math.max(1, Math.min(10, Number($('#modalQty')?.value) || 1));

    if (!id || !size) {
      const toast = $('#toast');
      if (toast) { toast.textContent = !size ? 'Choose a size before adding this item.' : 'Product unavailable. Please try again.'; toast.classList.add('show'); }
      return;
    }

    let cart = [];
    try { const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); if (Array.isArray(saved)) cart = saved; } catch {}
    const existing = cart.find((item) => item.id === id && item.size === size && item.color === productColor);
    if (existing) existing.qty = (Number(existing.qty) || 0) + quantity;
    else cart.push({ id, qty: quantity, size, color: productColor });

    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
    catch {
      const toast = $('#toast');
      if (toast) { toast.textContent = 'Could not save your bag in this browser.'; toast.classList.add('show'); }
      return;
    }

    const count = cart.reduce((total, item) => total + (Number(item.qty) || 0), 0);
    if ($('#cartCount')) $('#cartCount').textContent = String(count);
    $('#productDialog')?.close();
    const toast = $('#toast');
    if (toast) { toast.textContent = 'Added to your bag.'; toast.classList.add('show'); window.setTimeout(() => toast.classList.remove('show'), 2200); }
  }, true);
})();
