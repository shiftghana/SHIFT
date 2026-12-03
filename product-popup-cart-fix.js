(() => {
  'use strict';

  const CART_KEY = 'shift-gh-cart-v2';
  const $ = (selector, root = document) => root.querySelector(selector);

  // Keep the shopping bag closed when adding an item from the product dialog.
  document.addEventListener('click', (event) => {
    const addButton = event.target.closest('#modalAdd');
    if (!addButton) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    const name = ($('#modalName')?.textContent || '').trim();
    const productButton = [...document.querySelectorAll('#productGrid [data-open]')].find((button) => {
      return button.closest('.product-card')?.querySelector('.product-name')?.textContent.trim() === name;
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

  // Bag contents, address form and checkout remain reachable by scrolling the drawer.
  const style = document.createElement('style');
  style.textContent = `
    #productGrid .product-photo > span { display:none !important; }
    #cartDrawer {
      display:flex !important; flex-direction:column !important;
      height:100vh !important; height:100dvh !important; max-height:100vh !important; max-height:100dvh !important;
      overflow-y:auto !important; overflow-x:hidden !important;
      overscroll-behavior-y:contain !important; -webkit-overflow-scrolling:touch !important;
      touch-action:pan-y !important; scrollbar-gutter:stable;
    }
    #cartDrawer .drawer-head { position:sticky !important; top:0 !important; z-index:2 !important; flex:0 0 auto !important; background:rgba(250,249,246,.97) !important; }
    #cartDrawer .cart-items { flex:0 0 auto !important; min-height:auto !important; height:auto !important; overflow:visible !important; touch-action:pan-y !important; }
    #cartDrawer #deliveryForm { flex:0 0 auto !important; }
    #cartDrawer .cart-foot { position:sticky !important; bottom:0 !important; z-index:2 !important; flex:0 0 auto !important; background:rgba(250,249,246,.97) !important; }
  `;
  document.head.appendChild(style);

  function setOrderLabel() {
    const orderButton = $('#orderEnquiry');
    if (orderButton) orderButton.textContent = 'Order';
  }
  setOrderLabel();
  document.addEventListener('DOMContentLoaded', setOrderLabel, { once: true });
})();
