(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const wishlistKey = 'shift-gh-wishlist-v1';
  const WHATSAPP_NUMBER = '233538623281';

  let wishlist = [];
  try { wishlist = JSON.parse(localStorage.getItem(wishlistKey)) || []; } catch { wishlist = []; }

  const save = () => {
    try { localStorage.setItem(wishlistKey, JSON.stringify(wishlist)); } catch {}
  };

  const notify = message => {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window.shiftToastTimer);
    window.shiftToastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };

  function syncCards() {
    $$('.product-card').forEach(card => {
      const opener = $('[data-open]', card);
      const heart = $('.heart', card);
      if (!opener || !heart) return;

      const id = opener.dataset.open;
      const active = wishlist.includes(id);
      const label = active ? 'Remove from wishlist' : 'Add to wishlist';
      const icon = active ? '♥' : '♡';

      heart.dataset.wishlist = id;
      // Avoid replacing an unchanged text node: the grid observer watches childList,
      // so unconditional textContent writes can repeatedly retrigger it in Safari.
      if (heart.textContent !== icon) heart.textContent = icon;
      if (heart.getAttribute('aria-pressed') !== String(active)) {
        heart.setAttribute('aria-pressed', String(active));
      }
      if (heart.getAttribute('aria-label') !== label) heart.setAttribute('aria-label', label);
    });
  }

  const grid = $('#productGrid');
  if (grid) {
    syncCards();
    new MutationObserver(syncCards).observe(grid, { childList: true, subtree: true });
    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-wishlist]');
      if (!button) return;

      event.preventDefault();
      event.stopPropagation();
      const id = button.dataset.wishlist;
      wishlist = wishlist.includes(id)
        ? wishlist.filter(value => value !== id)
        : [...wishlist, id];
      save();
      syncCards();
      notify(wishlist.includes(id)
        ? 'Saved to your wishlist on this device.'
        : 'Removed from your wishlist.');
    });
  }

  const menu = $('#menuToggle');
  const nav = $('#nav');
  if (menu && nav) {
    menu.setAttribute('aria-expanded', 'false');
    menu.addEventListener('click', () => {
      requestAnimationFrame(() => {
        menu.setAttribute('aria-expanded', String(nav.classList.contains('nav-open')));
      });
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) {
        nav.classList.remove('nav-open');
        menu.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('keydown', event => {
    if ((event.key === '/' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'))
      && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      event.preventDefault();
      $('#shop')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#searchInput')?.focus(), 250);
    }
  });

  const dialog = $('#productDialog');
  if (dialog) {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }

  ['bag-enhancements.css', 'bag-buttons.css'].forEach(href => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  });

  function setupWhatsAppCheckout() {
    const orderButton = $('#orderEnquiry');
    const cartItems = $('#cartItems');
    if (!orderButton || !cartItems || $('#deliveryForm')) return;

    const form = document.createElement('form');
    form.id = 'deliveryForm';
    form.className = 'delivery-form';
    form.innerHTML = `
      <h3>Delivery &amp; contact details</h3>
      <label for="deliveryName">Full name <span aria-hidden="true">*</span></label>
      <input id="deliveryName" name="name" autocomplete="name" required maxlength="80" placeholder="Customer name">

      <label for="deliveryPhone">Phone number <span aria-hidden="true">*</span></label>
      <input id="deliveryPhone" name="phone" type="tel" autocomplete="tel" required minlength="7" maxlength="20" pattern="[+0-9()\\s-]{7,20}" placeholder="Customer phone number">

      <label for="deliveryRegion">Region <span aria-hidden="true">*</span></label>
      <select id="deliveryRegion" name="region" required>
        <option value="" disabled selected>Select region</option>
        <option>Ahafo</option><option>Ashanti</option><option>Bono</option>
        <option>Bono East</option><option>Central</option><option>Eastern</option>
        <option>Greater Accra</option><option>Northern</option><option>North East</option>
        <option>Oti</option><option>Savannah</option><option>Upper East</option>
        <option>Upper West</option><option>Volta</option><option>Western</option>
        <option>Western North</option>
      </select>

      <label for="deliveryAddress">Delivery location / address <span aria-hidden="true">*</span></label>
      <textarea id="deliveryAddress" name="address" autocomplete="street-address" required maxlength="300" rows="2" placeholder="Area, town and delivery directions"></textarea>

      <label for="deliveryNotes">Additional delivery notes <span class="optional">(optional)</span></label>
      <textarea id="deliveryNotes" name="notes" maxlength="250" rows="2" placeholder="Anything else we should know?"></textarea>`;

    const drawer = $('#cartDrawer');
    const scrollArea = document.createElement('div');
    scrollArea.className = 'cart-scroll';
    cartItems.parentNode.insertBefore(scrollArea, cartItems);
    scrollArea.append(cartItems, form);

    const header = $('.drawer-head', drawer);
    const total = $('.cart-total', drawer);
    const footer = orderButton.closest('.cart-foot, .cart-footer');
    const continueButton = $('#continueShopping', drawer);
    const note = footer?.querySelector('p');

    if (header && total) {
      const closeButton = $('#closeCart', header);
      if (closeButton) header.insertBefore(total, closeButton);
      else header.append(total);
    }

    if (note) {
      note.textContent = 'Review your delivery details, then send your order through WhatsApp.';
      note.classList.add('checkout-note');
      scrollArea.appendChild(note);
    }

    if (continueButton) {
      continueButton.classList.add('scrolling-cart-action');
      scrollArea.appendChild(continueButton);
    }

    orderButton.textContent = 'SEND ORDER ON WHATSAPP';
    orderButton.setAttribute('type', 'button');

    orderButton.addEventListener('click', event => {
      event.preventDefault();

      let cart;
      try { cart = JSON.parse(localStorage.getItem('shift-gh-cart-v2') || '[]'); }
      catch { cart = []; }

      if (!Array.isArray(cart) || cart.length === 0) {
        notify('Your bag is empty. Add a piece first.');
        return;
      }

      if (!form.reportValidity()) {
        form.querySelector(':invalid')?.focus();
        return;
      }

      const data = new FormData(form);
      const lines = [];

      cart.forEach((item, index) => {
        const line = cartItems.querySelectorAll('.cart-line')[index];
        const name = line?.querySelector('.line-copy b')?.textContent.trim()
          || line?.querySelector('b')?.textContent.trim()
          || item.name
          || item.productName
          || `SHIFT item ${index + 1}`;
        const quantity = Math.max(1, Number(item.qty) || 1);
        const color = String(item.color || 'Not specified').trim();
        const size = String(item.size || 'Not specified').trim();

        lines.push(`${index + 1}. ${name}\n   Colour: ${color}\n   Size: ${size}\n   Quantity: ${quantity}`);
      });

      const customerName = String(data.get('name') || '').trim();
      const customerPhone = String(data.get('phone') || '').trim();
      const region = String(data.get('region') || '').trim();
      const location = String(data.get('address') || '').trim();
      const notes = String(data.get('notes') || '').trim();

      const message = [
        'Hello SHIFT.GH, I would like to place an order.',
        '',
        'CUSTOMER DETAILS',
        `Name: ${customerName}`,
        `Phone: ${customerPhone}`,
        `Region: ${region}`,
        `Location: ${location}`,
        ...(notes ? [`Delivery notes: ${notes}`] : []),
        '',
        'ORDER ITEMS',
        ...lines
      ].join('\n');

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupWhatsAppCheckout, { once: true });
  } else {
    setupWhatsAppCheckout();
  }

  ['admin.js', 'site-image-admin.js'].forEach(src => {
    const script = document.createElement('script');
    script.src = src;
    script.defer = true;
    document.head.appendChild(script);
  });
})();
