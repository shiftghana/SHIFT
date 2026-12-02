(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const WISHLIST_KEY = 'shift-gh-wishlist-v1';
  const CART_KEY = 'shift-gh-cart-v2';
  const WHATSAPP_NUMBER = '233538623281';

  let wishlist = [];
  try { wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; } catch {}

  function notify(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window.shiftToastTimer);
    window.shiftToastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function syncCards() {
    $$('.product-card').forEach(card => {
      const opener = $('[data-open]', card);
      const heart = $('.heart', card);
      if (!opener || !heart) return;
      const active = wishlist.includes(opener.dataset.open);
      heart.dataset.wishlist = opener.dataset.open;
      if (heart.textContent !== (active ? '♥' : '♡')) heart.textContent = active ? '♥' : '♡';
      heart.setAttribute('aria-pressed', String(active));
      heart.setAttribute('aria-label', active ? 'Remove from wishlist' : 'Add to wishlist');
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
      wishlist = wishlist.includes(id) ? wishlist.filter(value => value !== id) : [...wishlist, id];
      try { localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist)); } catch {}
      syncCards();
      notify(wishlist.includes(id) ? 'Saved to your wishlist on this device.' : 'Removed from your wishlist.');
    });
  }

  const menu = $('#menuToggle');
  const nav = $('#nav');
  if (menu && nav) {
    menu.setAttribute('aria-expanded', 'false');
    menu.addEventListener('click', () => requestAnimationFrame(() => menu.setAttribute('aria-expanded', String(nav.classList.contains('nav-open')))));
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) {
        nav.classList.remove('nav-open');
        menu.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('keydown', event => {
    if ((event.key === '/' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      event.preventDefault();
      $('#shop')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#searchInput')?.focus(), 250);
    }
  });

  const productDialog = $('#productDialog');
  if (productDialog) productDialog.addEventListener('click', event => { if (event.target === productDialog) productDialog.close(); });

  ['bag-enhancements.css', 'bag-buttons.css'].forEach(href => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  });

  function setupCheckout() {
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
        <option>Ahafo</option><option>Ashanti</option><option>Bono</option><option>Bono East</option>
        <option>Central</option><option>Eastern</option><option>Greater Accra</option><option>Northern</option>
        <option>North East</option><option>Oti</option><option>Savannah</option><option>Upper East</option>
        <option>Upper West</option><option>Volta</option><option>Western</option><option>Western North</option>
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
    const orderFooter = orderButton.closest('.cart-foot, .cart-footer');
    const continueButton = $('#continueShopping', drawer);
    const note = orderFooter?.querySelector('p');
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
    orderButton.textContent = 'ORDER';
    orderButton.type = 'button';

    const reviewDialog = document.createElement('dialog');
    reviewDialog.id = 'checkoutReview';
    reviewDialog.setAttribute('aria-labelledby', 'checkoutReviewTitle');
    reviewDialog.innerHTML = `
      <div class="checkout-review-inner">
        <button type="button" class="checkout-review-close" aria-label="Close order review">×</button>
        <h2 id="checkoutReviewTitle">Review your order</h2>
        <p>Please check your personal and delivery details before continuing to WhatsApp.</p>
        <section class="checkout-review-card"><h3>Personal details</h3><div class="checkout-review-details"></div></section>
        <section class="checkout-review-card"><h3>Items in your bag</h3><div class="checkout-review-items"></div></section>
        <div class="checkout-review-actions">
          <button type="button" class="checkout-review-cancel">Back to details</button>
          <button type="button" class="checkout-review-confirm">Continue to WhatsApp</button>
        </div>
      </div>`;
    document.body.appendChild(reviewDialog);

    function getCart() {
      try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        return Array.isArray(cart) ? cart : [];
      } catch { return []; }
    }

    function getItemLines(cart) {
      return cart.map((item, index) => {
        const line = cartItems.querySelectorAll('.cart-line')[index];
        const name = line?.querySelector('.line-copy b')?.textContent.trim()
          || line?.querySelector('b')?.textContent.trim()
          || item.name || item.productName || `SHIFT item ${index + 1}`;
        return {
          name,
          color: String(item.color || 'Not specified'),
          size: String(item.size || 'Not specified'),
          quantity: Math.max(1, Number(item.qty) || 1)
        };
      });
    }

    function openReview() {
      const cart = getCart();
      if (!cart.length) { notify('Your bag is empty. Add a piece first.'); return; }
      if (!form.reportValidity()) { form.querySelector(':invalid')?.focus(); return; }

      const data = new FormData(form);
      const details = [
        ['Full name', data.get('name')],
        ['Phone number', data.get('phone')],
        ['Region', data.get('region')],
        ['Delivery address', data.get('address')],
        ['Additional notes', data.get('notes') || 'None']
      ];
      const detailsHost = $('.checkout-review-details', reviewDialog);
      detailsHost.replaceChildren();
      details.forEach(([label, value]) => {
        const item = document.createElement('p');
        const title = document.createElement('strong');
        title.textContent = `${label}: `;
        item.append(title, document.createTextNode(String(value || '').trim()));
        detailsHost.appendChild(item);
      });
      $('.checkout-review-items', reviewDialog).textContent = getItemLines(cart)
        .map((item, index) => `${index + 1}. ${item.name} — ${item.color}, size ${item.size} × ${item.quantity}`)
        .join('\n');
      reviewDialog.showModal();
    }

    function sendOrderToWhatsApp() {
      const cart = getCart();
      if (!cart.length) { reviewDialog.close(); notify('Your bag is empty. Add a piece first.'); return; }
      if (!form.reportValidity()) { reviewDialog.close(); form.querySelector(':invalid')?.focus(); return; }

      const data = new FormData(form);
      const lines = getItemLines(cart).map((item, index) =>
        `${index + 1}. ${item.name}\n   Colour: ${item.color}\n   Size: ${item.size}\n   Quantity: ${item.quantity}`
      );
      const notes = String(data.get('notes') || '').trim();
      const message = [
        'Hello SHIFT.GH, I would like to place an order.', '', 'CUSTOMER DETAILS',
        `Name: ${String(data.get('name') || '').trim()}`,
        `Phone: ${String(data.get('phone') || '').trim()}`,
        `Region: ${String(data.get('region') || '').trim()}`,
        `Location: ${String(data.get('address') || '').trim()}`,
        ...(notes ? [`Delivery notes: ${notes}`] : []),
        '', 'ORDER ITEMS', ...lines
      ].join('\n');
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      const whatsappWindow = window.open(url, '_blank');
      if (!whatsappWindow) {
        notify('WhatsApp could not be opened. Please allow pop-ups and try again.');
        return;
      }
      whatsappWindow.opener = null;
      reviewDialog.close();
      // Do not claim success or clear the bag: message sending is external and cannot be verified.
    }

    orderButton.addEventListener('click', openReview);
    $('.checkout-review-close', reviewDialog).addEventListener('click', () => reviewDialog.close());
    $('.checkout-review-cancel', reviewDialog).addEventListener('click', () => reviewDialog.close());
    $('.checkout-review-confirm', reviewDialog).addEventListener('click', sendOrderToWhatsApp);
    reviewDialog.addEventListener('click', event => { if (event.target === reviewDialog) reviewDialog.close(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupCheckout, { once: true });
  else setupCheckout();

  // Load admin core before its dependent catalog and fit-photo editors. Keeping these
  // scripts ordered ensures the editor exists before extension controls are installed.
  function loadAdminScripts(sources) {
    const [src, ...remaining] = sources;
    if (!src) return;
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.onload = () => loadAdminScripts(remaining);
    script.onerror = () => {
      console.error(`Could not load admin module: ${src}`);
      loadAdminScripts(remaining);
    };
    document.head.appendChild(script);
  }
  loadAdminScripts(['admin.js', 'catalog-loader.js', 'fit-image-admin.js', 'site-image-admin.js']);
})();
