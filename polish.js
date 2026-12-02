(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const wishlistKey = 'shift-gh-wishlist-v1';
  const WHATSAPP_NUMBER = '233538623281';
  const CART_KEY = 'shift-gh-cart-v2';

  let wishlist = [];
  try { wishlist = JSON.parse(localStorage.getItem(wishlistKey)) || []; } catch { wishlist = []; }

  const save = () => { try { localStorage.setItem(wishlistKey, JSON.stringify(wishlist)); } catch {} };
  const notify = message => {
    const toast = $('#toast'); if (!toast) return;
    toast.textContent = message; toast.classList.add('show'); clearTimeout(window.shiftToastTimer);
    window.shiftToastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };

  function syncCards() {
    $$('.product-card').forEach(card => {
      const opener = $('[data-open]', card), heart = $('.heart', card);
      if (!opener || !heart) return;
      const id = opener.dataset.open, active = wishlist.includes(id);
      heart.dataset.wishlist = id;
      if (heart.textContent !== (active ? '♥' : '♡')) heart.textContent = active ? '♥' : '♡';
      heart.setAttribute('aria-pressed', String(active));
      heart.setAttribute('aria-label', active ? 'Remove from wishlist' : 'Add to wishlist');
    });
  }

  const grid = $('#productGrid');
  if (grid) {
    syncCards(); new MutationObserver(syncCards).observe(grid, { childList: true, subtree: true });
    grid.addEventListener('click', event => {
      const button = event.target.closest('[data-wishlist]'); if (!button) return;
      event.preventDefault(); event.stopPropagation();
      const id = button.dataset.wishlist;
      wishlist = wishlist.includes(id) ? wishlist.filter(value => value !== id) : [...wishlist, id];
      save(); syncCards(); notify(wishlist.includes(id) ? 'Saved to your wishlist on this device.' : 'Removed from your wishlist.');
    });
  }

  const menu = $('#menuToggle'), nav = $('#nav');
  if (menu && nav) {
    menu.setAttribute('aria-expanded', 'false');
    menu.addEventListener('click', () => requestAnimationFrame(() => menu.setAttribute('aria-expanded', String(nav.classList.contains('nav-open')))));
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) { nav.classList.remove('nav-open'); menu.setAttribute('aria-expanded', 'false'); }
    });
  }

  document.addEventListener('keydown', event => {
    if ((event.key === '/' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      event.preventDefault(); $('#shop')?.scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#searchInput')?.focus(), 250);
    }
  });
  const productDialog = $('#productDialog');
  if (productDialog) productDialog.addEventListener('click', event => { if (event.target === productDialog) productDialog.close(); });

  ['bag-enhancements.css', 'bag-buttons.css'].forEach(href => {
    const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = href; document.head.appendChild(link);
  });

  function setupWhatsAppCheckout() {
    const orderButton = $('#orderEnquiry'), cartItems = $('#cartItems');
    if (!orderButton || !cartItems || $('#deliveryForm')) return;

    const form = document.createElement('form'); form.id = 'deliveryForm'; form.className = 'delivery-form';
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

    const drawer = $('#cartDrawer'), scrollArea = document.createElement('div'); scrollArea.className = 'cart-scroll';
    cartItems.parentNode.insertBefore(scrollArea, cartItems); scrollArea.append(cartItems, form);
    const header = $('.drawer-head', drawer), total = $('.cart-total', drawer);
    const footer = orderButton.closest('.cart-foot, .cart-footer'), continueButton = $('#continueShopping', drawer), note = footer?.querySelector('p');
    if (header && total) { const closeButton = $('#closeCart', header); if (closeButton) header.insertBefore(total, closeButton); else header.append(total); }
    if (note) { note.textContent = 'Review your delivery details, then send your order through WhatsApp.'; note.classList.add('checkout-note'); scrollArea.appendChild(note); }
    if (continueButton) { continueButton.classList.add('scrolling-cart-action'); scrollArea.appendChild(continueButton); }
    orderButton.textContent = 'ORDER'; orderButton.setAttribute('type', 'button');

    const flowStyle = document.createElement('style');
    flowStyle.textContent = `
      #checkoutReview{width:min(520px,calc(100% - 28px));max-height:min(86vh,760px);padding:0;border:1px solid rgba(255,255,255,.82);border-radius:24px;background:rgba(250,249,246,.96);color:#202638;box-shadow:0 24px 90px rgba(10,15,28,.32)}
      #checkoutReview::backdrop{background:rgba(14,18,29,.58);backdrop-filter:blur(8px)}
      .checkout-review-inner{padding:clamp(22px,5vw,34px);font:14px/1.55 'DM Sans',Arial,sans-serif}
      .checkout-review-inner h2{margin:0 0 6px;font-size:23px}.checkout-review-inner>p{margin:0 0 18px;color:#686b75}
      .checkout-review-card{margin:12px 0;padding:14px;border:1px solid rgba(255,255,255,.95);border-radius:15px;background:linear-gradient(145deg,rgba(255,255,255,.88),rgba(233,237,245,.62));box-shadow:inset 0 1px 0 #fff}
      .checkout-review-card h3{margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase}.checkout-review-card p{margin:4px 0;overflow-wrap:anywhere}
      .checkout-review-items{max-height:180px;overflow:auto;white-space:pre-line}.checkout-review-actions{display:flex;gap:10px;margin-top:18px}.checkout-review-actions button{flex:1;min-height:48px;border:1px solid rgba(255,255,255,.75);border-radius:10px;font-weight:800;cursor:pointer}
      .checkout-review-cancel{background:rgba(255,255,255,.8);color:#202638}.checkout-review-confirm{background:rgba(30,38,64,.92);color:white;backdrop-filter:blur(12px)}
      .checkout-success{text-align:center;padding:46px 24px}.checkout-success-mark{display:grid;place-items:center;width:76px;height:76px;margin:0 auto 16px;border-radius:50%;background:#e5f7ea;color:#159447;font-size:48px;font-weight:800}.checkout-success h2{margin:0;color:#176b39;font-size:22px}
      @media(max-width:520px){.checkout-review-actions{flex-direction:column}.checkout-review-actions button{flex:none}}
    `;
    document.head.appendChild(flowStyle);
    const reviewDialog = document.createElement('dialog'); reviewDialog.id = 'checkoutReview';
    document.body.appendChild(reviewDialog);

    function currentCart() { try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; } }
    function productLines(cart) {
      return cart.map((item, index) => {
        const line = cartItems.querySelectorAll('.cart-line')[index];
        const name = line?.querySelector('.line-copy b')?.textContent.trim() || line?.querySelector('b')?.textContent.trim() || item.name || item.productName || `SHIFT item ${index + 1}`;
        return `${index + 1}. ${name} — ${item.color || 'Not specified'}, size ${item.size || 'Not specified'} × ${Math.max(1, Number(item.qty) || 1)}`;
      });
    }
    function openReview() {
      let cart = currentCart();
      if (!Array.isArray(cart) || !cart.length) { notify('Your bag is empty. Add a piece first.'); return; }
      if (!form.reportValidity()) { form.querySelector(':invalid')?.focus(); return; }
      const data = new FormData(form);
      const details = [
        ['Full name', data.get('name')], ['Phone number', data.get('phone')], ['Region', data.get('region')],
        ['Delivery address', data.get('address')], ['Additional notes', data.get('notes') || 'None']
      ];
      reviewDialog.innerHTML = `<div class="checkout-review-inner"><h2>Review your order</h2><p>Please check your personal and delivery details before continuing.</p><section class="checkout-review-card"><h3>Personal details</h3><div class="checkout-review-details"></div></section><section class="checkout-review-card"><h3>Items in your bag</h3><div class="checkout-review-items"></div></section><div class="checkout-review-actions"><button type="button" class="checkout-review-cancel">Back to details</button><button type="button" class="checkout-review-confirm">Continue to WhatsApp</button></div></div>`;
      const detailsHost = $('.checkout-review-details', reviewDialog);
      details.forEach(([label, value]) => { const p = document.createElement('p'); const strong = document.createElement('strong'); strong.textContent = `${label}: `; p.append(strong, document.createTextNode(String(value || '').trim())); detailsHost.appendChild(p); });
      $('.checkout-review-items', reviewDialog).textContent = productLines(cart).join('\n');
      $('.checkout-review-cancel', reviewDialog).addEventListener('click', () => reviewDialog.close());
      $('.checkout-review-confirm', reviewDialog).addEventListener('click', () => {
        reviewDialog.close();
        orderButton.dataset.checkoutApproved = 'true';
        orderButton.click();
        showWhatsAppHandoff();
      });
      reviewDialog.showModal();
    }

    // Intercept the first click so the customer can inspect all details before the WhatsApp handoff.
    orderButton.addEventListener('click', event => {
      if (orderButton.dataset.checkoutApproved === 'true') { delete orderButton.dataset.checkoutApproved; return; }
      event.preventDefault(); event.stopImmediatePropagation(); openReview();
    }, true);

    function showWhatsAppHandoff() {
      reviewDialog.innerHTML = `<div class="checkout-review-inner"><h2>Send your order</h2><p>WhatsApp has opened with your order details. Send the message there, then return here and confirm below.</p><div class="checkout-review-actions"><button type="button" class="checkout-review-cancel">Not sent yet</button><button type="button" class="checkout-review-confirm">I sent my order</button></div></div>`;
      $('.checkout-review-cancel', reviewDialog).addEventListener('click', () => reviewDialog.close());
      $('.checkout-review-confirm', reviewDialog).addEventListener('click', () => {
        try { localStorage.setItem(CART_KEY, '[]'); } catch {}
        $('#cartCount').textContent = '0'; $('#drawerCount').textContent = '(0)';
        cartItems.innerHTML = '<p class="empty-cart">Your bag is empty. Add a piece to get started.</p>';
        $('#cartTotal').textContent = 'GH₵0.00';
        $('#closeCart')?.click();
        reviewDialog.innerHTML = '<div class="checkout-success"><div class="checkout-success-mark" aria-hidden="true">✔</div><h2>Order placed successfully</h2></div>';
        reviewDialog.setAttribute('aria-label', 'Order placed successfully');
        $('.checkout-success', reviewDialog).setAttribute('role', 'status');
        setTimeout(() => { if (reviewDialog.open) reviewDialog.close(); }, 3200);
      });
      reviewDialog.showModal();
    }

    // Keep the original WhatsApp order handler, but let it run only after the review is confirmed.
    orderButton.addEventListener('click', event => {
      if (orderButton.dataset.checkoutApproved !== 'true') return;
      event.preventDefault();
      const cart = currentCart();
      if (!Array.isArray(cart) || !cart.length) { notify('Your bag is empty. Add a piece first.'); return; }
      if (!form.reportValidity()) { form.querySelector(':invalid')?.focus(); return; }
      const data = new FormData(form), lines = [];
      cart.forEach((item, index) => {
        const line = cartItems.querySelectorAll('.cart-line')[index];
        const name = line?.querySelector('.line-copy b')?.textContent.trim() || line?.querySelector('b')?.textContent.trim() || item.name || item.productName || `SHIFT item ${index + 1}`;
        lines.push(`${index + 1}. ${name}\n   Colour: ${item.color || 'Not specified'}\n   Size: ${item.size || 'Not specified'}\n   Quantity: ${Math.max(1, Number(item.qty) || 1)}`);
      });
      const message = ['Hello SHIFT.GH, I would like to place an order.', '', 'CUSTOMER DETAILS', `Name: ${String(data.get('name') || '').trim()}`, `Phone: ${String(data.get('phone') || '').trim()}`, `Region: ${String(data.get('region') || '').trim()}`, `Location: ${String(data.get('address') || '').trim()}`, ...(String(data.get('notes') || '').trim() ? [`Delivery notes: ${String(data.get('notes')).trim()}`] : []), '', 'ORDER ITEMS', ...lines].join('\n');
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      delete orderButton.dataset.checkoutApproved;
      showWhatsAppHandoff();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupWhatsAppCheckout, { once: true });
  else setupWhatsAppCheckout();

  ['admin.js', 'site-image-admin.js'].forEach(src => { const script = document.createElement('script'); script.src = src; script.defer = true; document.head.appendChild(script); });
})();
