(() => {
  'use strict';

  const tops = [
    ['SHIFT Oversized Graphic Tee — Black','Black',58,'A relaxed everyday graphic tee with an easy oversized shape.'],
    ['SHIFT Vintage Wash Graphic Tee — Charcoal','Charcoal',62,'A lived-in wash and relaxed cut bring a vintage feel to this everyday tee.'],
    ['SHIFT Puff Print Streetwear Tee — Cream','Cream',60,'A soft cream tee finished with a raised, tactile graphic.'],
    ['SHIFT Minimal Logo Tee — White','White',52,'A clean, versatile staple with a subtle SHIFT mark.'],
    ['SHIFT Boxy Fit Graphic Tee — Navy','Navy',58,'A boxy cut and bold graphic make this an easy statement layer.'],
    ['SHIFT Heavyweight Cotton Tee — Black','Black',65,'A substantial cotton feel with a structured, relaxed silhouette.'],
    ['SHIFT Heavyweight Cotton Tee — White','White',65,'A crisp heavyweight essential that holds its shape.'],
    ['SHIFT Heavyweight Cotton Tee — Olive','Olive',65,'A heavyweight cotton staple in an earthy olive tone.'],
    ['SHIFT Long Sleeve Thermal Tee — Black','Black',60,'A textured long sleeve layer built for cooler evenings.'],
    ['SHIFT Waffle Knit Long Sleeve Tee — Cream','Cream',62,'Soft waffle texture and an easy fit bring depth to a simple layer.'],
    ['SHIFT Oversized Hoodie — Black','Black',70,'A relaxed pullover hoodie with a roomy, comfortable feel.'],
    ['SHIFT Oversized Hoodie — Grey','Grey',70,'The everyday oversized hoodie in an easy-to-style grey.'],
    ['SHIFT Zip-Up Hoodie — Navy','Navy',70,'A clean zip-up layer for flexible everyday styling.'],
    ['SHIFT Zip-Up Hoodie — Charcoal','Charcoal',70,'A versatile charcoal zip hoodie with a relaxed profile.'],
    ['SHIFT Classic Crewneck Sweatshirt — Cream','Cream',68,'A clean crewneck that layers easily through the week.'],
    ['SHIFT Premium Crewneck Sweatshirt — Black','Black',70,'A refined black crewneck with a substantial, soft feel.'],
    ['SHIFT Football Streetwear Jersey — Navy','Navy',65,'Sport-inspired details meet a relaxed streetwear fit.'],
    ['SHIFT Basketball Oversized Jersey — Black','Black',65,'A breathable, oversized jersey shape made for layering.'],
    ['SHIFT Retro Racing Graphic Jersey — White','White',65,'A throwback racing-inspired graphic on a relaxed jersey silhouette.'],
    ['SHIFT Flannel Overshirt — Black and Cream','Black and Cream',68,'A check-pattern overshirt that works open or buttoned up.']
  ];
  const bottoms = [
    ['SHIFT Baggy Light-Wash Jeans','Blue',70,'Relaxed light-wash denim with room through the leg.'],
    ['SHIFT Baggy Faded Black Jeans','Faded Black',70,'Washed black denim and a comfortable baggy silhouette.'],
    ['SHIFT Raw Indigo Wide-Leg Jeans','Indigo',70,'Deep indigo denim with an easy, wide-leg cut.'],
    ['SHIFT Distressed Baggy Jeans','Blue',70,'A relaxed denim shape with considered distressed details.'],
    ['SHIFT Stacked Denim Jeans — Black','Black',70,'Black denim with a longer stacked silhouette.'],
    ['SHIFT Stacked Denim Jeans — Blue','Blue',70,'Everyday blue denim with a relaxed stacked leg.'],
    ['SHIFT Wide-Leg Cargo Pants — Black','Black',68,'Utility-inspired pockets meet a loose, comfortable leg.'],
    ['SHIFT Wide-Leg Cargo Pants — Olive','Olive',68,'A roomy cargo silhouette in a versatile olive shade.'],
    ['SHIFT Parachute Pants — Black','Black',65,'Light-feeling, relaxed parachute styling with easy movement.'],
    ['SHIFT Parachute Pants — Grey','Grey',65,'A versatile grey parachute pant with a roomy fit.'],
    ['SHIFT Baggy Sweatpants — Black','Black',60,'Soft everyday sweats with a relaxed, roomy cut.'],
    ['SHIFT Baggy Sweatpants — Grey','Grey',60,'The easy baggy sweatpant in a classic grey.'],
    ['SHIFT Cuffed Joggers — Black','Black',58,'A casual jogger with a cuffed hem and comfortable feel.'],
    ['SHIFT Cuffed Joggers — Charcoal','Charcoal',58,'An easy charcoal jogger made for everyday wear.'],
    ['SHIFT Baggy Denim Jorts — Light Blue','Light Blue',60,'Relaxed denim shorts with a roomy summer silhouette.'],
    ['SHIFT Baggy Denim Jorts — Black','Black',60,'Easy black denim jorts with a loose, above-the-knee shape.'],
    ['SHIFT Utility Cargo Shorts — Olive','Olive',58,'Practical cargo details in a relaxed warm-weather short.'],
    ['SHIFT Utility Cargo Shorts — Black','Black',58,'A versatile black utility short with room to move.'],
    ['SHIFT Athletic Mesh Shorts — Black','Black',52,'Lightweight mesh shorts for a sporty everyday rotation.'],
    ['SHIFT Athletic Mesh Shorts — Navy','Navy',52,'A classic navy mesh short with an easy athletic feel.']
  ];
  const photoUrls = [
    "https://images.squarespace-cdn.com/content/v1/5a8c2bd89f07f559bf6d5db1/9b83b17b-aa4d-4114-bb50-81d94fafe07f/StudioCreatives2202220170%2Bcopy.jpg",
    "https://head2soleau.com/cdn/shop/files/1_9690d861-0a24-4155-8b87-dc5ef64d737f.webp?crop=center&height=1200&v=1762494565&width=1200",
    "https://pvot-apparel.com/cdn/shop/products/Whiteloose.png?v=1674560506&width=805",
    "https://attic-sendai.com/cdn/shop/files/15_27226a8e-b170-48bc-9a58-733d0eb766b4.jpg?v=1774158823&width=1946",
    "https://concreteorchids.com/cdn/shop/files/core-tee-in-stone-washed-cotton-4683474_2048x2048.png?v=1755677144",
    "https://www.acnestudios.com/on/demandware.static/-/Sites-acne-product-catalog/default/dw88a8be2d/images/BL/BL0328-/1120x/BL0328-900_FLAT.jpg",
    "https://files.cdn.printful.com/o/upload/blog-post-img-upload/28/28cd2d4ce696a90aff10aa89e0bcfd2c_l",
    "https://static.wixstatic.com/media/1bf01a_0dfb06035d134445834b928ef9dd2c50~mv2.png/v1/fill/w_1000%2Ch_1000%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01/1bf01a_0dfb06035d134445834b928ef9dd2c50~mv2.png",
    "https://www.blesstreetwear.com/uploads/a-clean-outfit-flat-lay-featuring-a-white-heavywei.jpg",
    "https://www.adstronaut.net/assets/programmatic/use-cases/recolor-for-streetwear-capsule-flatlay.webp",
    "https://images.squarespace-cdn.com/content/v1/5a8c2bd89f07f559bf6d5db1/9b83b17b-aa4d-4114-bb50-81d94fafe07f/StudioCreatives2202220170%2Bcopy.jpg",
    "https://head2soleau.com/cdn/shop/files/1_9690d861-0a24-4155-8b87-dc5ef64d737f.webp?crop=center&height=1200&v=1762494565&width=1200",
    "https://pvot-apparel.com/cdn/shop/products/Whiteloose.png?v=1674560506&width=805",
    "https://attic-sendai.com/cdn/shop/files/15_27226a8e-b170-48bc-9a58-733d0eb766b4.jpg?v=1774158823&width=1946",
    "https://concreteorchids.com/cdn/shop/files/core-tee-in-stone-washed-cotton-4683474_2048x2048.png?v=1755677144",
    "https://www.acnestudios.com/on/demandware.static/-/Sites-acne-product-catalog/default/dw88a8be2d/images/BL/BL0328-/1120x/BL0328-900_FLAT.jpg",
    "https://files.cdn.printful.com/o/upload/blog-post-img-upload/28/28cd2d4ce696a90aff10aa89e0bcfd2c_l",
    "https://static.wixstatic.com/media/1bf01a_0dfb06035d134445834b928ef9dd2c50~mv2.png/v1/fill/w_1000%2Ch_1000%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01/1bf01a_0dfb06035d134445834b928ef9dd2c50~mv2.png",
    "https://www.blesstreetwear.com/uploads/a-clean-outfit-flat-lay-featuring-a-white-heavywei.jpg",
    "https://www.adstronaut.net/assets/programmatic/use-cases/recolor-for-streetwear-capsule-flatlay.webp",
    "https://image.msscdn.net/thumbnails/images/goods_img/20241115/4617936/4617936_17319933209958_big.jpg",
    "https://decarbashop.com/cdn/shop/files/blacknew6_10b9c18e-7883-47d5-b9fb-6f2732772cf0.jpg?v=1741266744&width=2048",
    "https://i5.walmartimages.com/asr/94a5dd7e-a49a-4a78-922b-a2cc5d29a2c5.b71ad76e68c03169ed3ccc339be46325.jpeg?odnBg=FFFFFF&odnHeight=768&odnWidth=768",
    "https://wearstreetculture.in/cdn/shop/files/AIRA7652.jpg?v=1758630028&width=713",
    "https://www.rakuten.ne.jp/gold/keeshop/pr5230111dsc06644.jpg",
    "https://loom-osaka.com/cdn/shop/files/3O0A5445_6b7cf471-f13a-4ee9-903c-fe2a6bfe7074_1200x1200.jpg?v=1749949682",
    "https://cdn.shopify.com/s/files/1/0695/4542/7101/files/O1CN01j0D9571dGJZNO23ML__782453708.jpg?v=1748724009",
    "https://trillclothingmrkt.com/cdn/shop/files/IMG_0396.jpg?v=1702399540&width=1946",
    "https://static.wixstatic.com/media/1bf01a_0dfb06035d134445834b928ef9dd2c50~mv2.png/v1/fill/w_1000%2Ch_1000%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01/1bf01a_0dfb06035d134445834b928ef9dd2c50~mv2.png",
    "https://www.blesstreetwear.com/uploads/a-clean-outfit-flat-lay-featuring-a-white-heavywei.jpg",
    "https://image.msscdn.net/thumbnails/images/goods_img/20241115/4617936/4617936_17319933209958_big.jpg",
    "https://decarbashop.com/cdn/shop/files/blacknew6_10b9c18e-7883-47d5-b9fb-6f2732772cf0.jpg?v=1741266744&width=2048",
    "https://i5.walmartimages.com/asr/94a5dd7e-a49a-4a78-922b-a2cc5d29a2c5.b71ad76e68c03169ed3ccc339be46325.jpeg?odnBg=FFFFFF&odnHeight=768&odnWidth=768",
    "https://wearstreetculture.in/cdn/shop/files/AIRA7652.jpg?v=1758630028&width=713",
    "https://www.rakuten.ne.jp/gold/keeshop/pr5230111dsc06644.jpg",
    "https://loom-osaka.com/cdn/shop/files/3O0A5445_6b7cf471-f13a-4ee9-903c-fe2a6bfe7074_1200x1200.jpg?v=1749949682",
    "https://cdn.shopify.com/s/files/1/0695/4542/7101/files/O1CN01j0D9571dGJZNO23ML__782453708.jpg?v=1748724009",
    "https://trillclothingmrkt.com/cdn/shop/files/IMG_0396.jpg?v=1702399540&width=1946",
    "https://static.wixstatic.com/media/1bf01a_0dfb06035d134445834b928ef9dd2c50~mv2.png/v1/fill/w_1000%2Ch_1000%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01/1bf01a_0dfb06035d134445834b928ef9dd2c50~mv2.png",
    "https://www.blesstreetwear.com/uploads/a-clean-outfit-flat-lay-featuring-a-white-heavywei.jpg"
  ];
  const products = [
    ...tops.map((item, index) => ({
      id: `top-${index + 1}`,
      name: item[0],
      color: item[1],
      price: item[2],
      description: item[3],
      category: 'tops',
      image: photoUrls[index % 20]
    })),
    ...bottoms.map((item, index) => ({
      id: `bottom-${index + 1}`,
      name: item[0],
      color: item[1],
      price: item[2],
      description: item[3],
      category: 'bottoms',
      image: photoUrls[20 + (index % 20)]
    }))
  ];

  function image(photoId, width = 1000) {
    return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=85`;
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const money = (amount) => `GH₵${Number(amount).toFixed(2)}`;
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const CART_KEY = 'shift-gh-cart-v2';
  const readCart = () => { try { const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); return Array.isArray(saved) ? saved : []; } catch { return []; } };
  let cart = readCart();
  let activeProduct = null;
  let selectedSize = '';
  let fitIndex = 0;

  function toast(message) { const node = $('#toast'); if (!node) return; node.textContent = message; node.classList.add('show'); window.clearTimeout(toast.timer); toast.timer = window.setTimeout(() => node.classList.remove('show'), 2400); }
  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { toast('Your bag could not be saved in this browser.'); } }
  function renderProducts() {
    const grid = $('#productGrid'); if (!grid) return;
    const query = ($('#searchInput')?.value || '').trim().toLowerCase();
    const category = $('#categoryFilter')?.value || 'all';
    const colour = $('#colorFilter')?.value || 'all';
    const sort = $('#sortSelect')?.value || 'featured';
    let list = products.filter((p) => (!query || `${p.name} ${p.description} ${p.color}`.toLowerCase().includes(query)) && (category === 'all' || p.category === category) && (colour === 'all' || p.color === colour));
    if (sort === 'low') list = [...list].sort((a,b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a,b) => b.price - a.price);
    if (sort === 'az') list = [...list].sort((a,b) => a.name.localeCompare(b.name));
    grid.innerHTML = list.map((p) => `<article class="product-card"><button class="product-photo" type="button" data-open="${p.id}" aria-label="View ${escapeHtml(p.name)} and select a size"><img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy"><span>${escapeHtml(p.category)}</span></button><div class="card-meta"><h3 class="product-name">${escapeHtml(p.name)}</h3><strong>${money(p.price)}</strong></div><p class="card-meta">${escapeHtml(p.color)}</p></article>`).join('');
    const status = $('#resultsStatus'); if (status) status.textContent = `Showing ${list.length} of ${products.length} pieces`;
    const empty = $('#emptyState'); if (empty) empty.hidden = list.length !== 0;
  }
  function renderCart() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    if ($('#cartCount')) $('#cartCount').textContent = String(count);
    if ($('#drawerCount')) $('#drawerCount').textContent = `(${count})`;
    const host = $('#cartLines');
    if (host) host.innerHTML = cart.map((item, index) => { const p = products.find((product) => product.id === item.id); if (!p) return ''; return `<article class="cart-line"><img src="${p.image}" alt=""><div class="line-copy"><b>${escapeHtml(p.name)}</b><span class="line-meta">${escapeHtml(item.color || p.color)} · Size ${escapeHtml(item.size || 'M')}</span><strong>${money(p.price)}</strong><div class="quantity"><button type="button" data-qty="-1" data-index="${index}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button type="button" data-qty="1" data-index="${index}" aria-label="Increase quantity">+</button></div><button class="remove-line" type="button" data-remove="${index}">Remove</button></div></article>`; }).join('');
    const total = cart.reduce((sum, item) => sum + (products.find((p) => p.id === item.id)?.price || 0) * item.qty, 0);
    if ($('#cartTotal')) $('#cartTotal').textContent = money(total);
    if ($('#deliveryForm')) $('#deliveryForm').hidden = cart.length === 0;
    if ($('.cart-foot')) $('.cart-foot').hidden = cart.length === 0;
  }
  function openCart() { renderCart(); $('#cartDrawer')?.classList.add('open'); $('#cartDrawer')?.setAttribute('aria-hidden', 'false'); $('#scrim')?.classList.add('show'); document.body.classList.add('locked'); }
  function closeCart() { $('#cartDrawer')?.classList.remove('open'); $('#cartDrawer')?.setAttribute('aria-hidden', 'true'); $('#scrim')?.classList.remove('show'); document.body.classList.remove('locked'); }
  function openProduct(product) {
    activeProduct = product; selectedSize = '';
    const img = $('#modalImage'); if (img) { img.src = product.image; img.alt = product.name; }
    if ($('#modalName')) $('#modalName').textContent = product.name;
    if ($('#modalPrice')) $('#modalPrice').textContent = money(product.price);
    if ($('#modalCategory')) $('#modalCategory').textContent = `${product.category.toUpperCase()} / SHIFT.GH`;
    if ($('#modalDescription')) $('#modalDescription').textContent = product.description;
    if ($('#modalQty')) $('#modalQty').value = '1';
    const sizes = $('#modalSizes');
    if (sizes) sizes.innerHTML = ['XS','S','M','L','XL','XXL'].map((size) => `<button type="button" class="size" data-size="${size}" aria-pressed="false">${size}</button>`).join('');
    const dialog = $('#productDialog');
    if (!dialog) { toast('Product options are temporarily unavailable.'); return; }
    try { if (!dialog.open) dialog.showModal(); }
    catch { dialog.setAttribute('open', ''); }
  }
  function addToBag() {
    if (!activeProduct) return;
    if (!selectedSize) { toast('Choose a size before adding this item.'); return; }
    const quantity = Math.max(1, Math.min(10, Number($('#modalQty')?.value) || 1));
    const existing = cart.find((item) => item.id === activeProduct.id && item.size === selectedSize && item.color === activeProduct.color);
    if (existing) existing.qty += quantity; else cart.push({ id: activeProduct.id, qty: quantity, size: selectedSize, color: activeProduct.color });
    saveCart(); renderCart(); $('#productDialog')?.close(); openCart();
  }
  function setupFit() {
    const models = [{ name: 'SLIM BUILD', desc: 'A clean, closer silhouette with room to move.', photo: 'photo-1515886657613-9f3515b0c78f' }, { name: 'REGULAR BUILD', desc: 'An easy everyday fit with a little extra room.', photo: 'photo-1529139574466-a303027c1d8b' }, { name: 'PLUS BUILD', desc: 'A relaxed, generous shape designed for comfort.', photo: 'photo-1539109136881-3be0616acf3b' }];
    const show = (index) => { fitIndex = (index + models.length) % models.length; const model = models[fitIndex]; if ($('#fitImage')) { $('#fitImage').src = image(model.photo, 1100); $('#fitImage').alt = `${model.name.toLowerCase()} fit inspiration`; } if ($('#fitName')) $('#fitName').textContent = model.name; if ($('#fitDesc')) $('#fitDesc').textContent = model.desc; $$('[data-fit]').forEach((button, i) => button.classList.toggle('active', i === fitIndex)); };
    $('#fitPrev')?.addEventListener('click', () => show(fitIndex - 1)); $('#fitNext')?.addEventListener('click', () => show(fitIndex + 1)); $$('[data-fit]').forEach((button) => button.addEventListener('click', () => show(Number(button.dataset.fit))));
  }
  function sendOrder() {
    if (!cart.length) { toast('Your bag is empty. Add a piece first.'); return; }
    const form = $('#deliveryForm'); if (!form?.reportValidity()) return;
    const data = new FormData(form);
    const rows = cart.map((item, i) => { const p = products.find((product) => product.id === item.id); return `${i + 1}. ${p?.name || 'SHIFT item'} — ${item.color}, size ${item.size} × ${item.qty} (${money((p?.price || 0) * item.qty)})`; });
    const note = String(data.get('notes') || '').trim();
    const message = ['Hello SHIFT.GH, I would like to place an order.', '', 'CUSTOMER DETAILS', `Name: ${data.get('name')}`, `Phone: ${data.get('phone')}`, `Region: ${data.get('region')}`, `Location: ${data.get('address')}`, ...(note ? [`Notes: ${note}`] : []), '', 'ORDER ITEMS', ...rows, '', `Subtotal: ${money(cart.reduce((sum, item) => sum + (products.find((p) => p.id === item.id)?.price || 0) * item.qty, 0))}`].join('\n');
    const url = `https://wa.me/233538623281?text=${encodeURIComponent(message)}`;
    const link = document.createElement('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.click();
  }
  function setup() {
    const colors = $('#colorFilter'); if (colors) colors.innerHTML = '<option value="all">All colours</option>' + [...new Set(products.map((p) => p.color))].sort().map((color) => `<option value="${escapeHtml(color)}">${escapeHtml(color)}</option>`).join('');
    if ($('#year')) $('#year').textContent = String(new Date().getFullYear());
    $('#menuToggle')?.addEventListener('click', () => { const nav = $('#nav'); if (!nav) return; const open = nav.classList.toggle('nav-open'); $('#menuToggle').setAttribute('aria-expanded', String(open)); });
    $('#nav')?.addEventListener('click', (event) => { const link = event.target.closest('a'); if (!link) return; const filter = link.dataset.category; if (filter && $('#categoryFilter')) { $('#categoryFilter').value = filter; renderProducts(); } $('#nav').classList.remove('nav-open'); $('#menuToggle')?.setAttribute('aria-expanded', 'false'); });
    $$('[data-category]').forEach((link) => link.addEventListener('click', () => { const value = link.dataset.category; if (value && $('#categoryFilter')) { $('#categoryFilter').value = value; renderProducts(); } }));
    ['searchInput','categoryFilter','colorFilter','sortSelect'].forEach((id) => { const node = $('#' + id); node?.addEventListener(id === 'searchInput' ? 'input' : 'change', renderProducts); });
    $('#clearFilters')?.addEventListener('click', () => { if ($('#searchInput')) $('#searchInput').value = ''; if ($('#categoryFilter')) $('#categoryFilter').value = 'all'; if ($('#colorFilter')) $('#colorFilter').value = 'all'; if ($('#sortSelect')) $('#sortSelect').value = 'featured'; renderProducts(); });
    $('#productGrid')?.addEventListener('click', (event) => { const opener = event.target.closest('[data-open]'); if (!opener) return; const product = products.find((p) => p.id === opener.dataset.open); if (product) openProduct(product); });
    $('#modalSizes')?.addEventListener('click', (event) => { const button = event.target.closest('[data-size]'); if (!button) return; selectedSize = button.dataset.size; $$('#modalSizes [data-size]').forEach((node) => { node.classList.toggle('selected', node === button); node.setAttribute('aria-pressed', String(node === button)); }); });
    $('#modalAdd')?.addEventListener('click', addToBag); $('#closeProduct')?.addEventListener('click', () => $('#productDialog')?.close());
    $('#productDialog')?.addEventListener('click', (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); });
    $('#cartToggle')?.addEventListener('click', openCart); $('#closeCart')?.addEventListener('click', closeCart); $('#scrim')?.addEventListener('click', closeCart); $('#continueShopping')?.addEventListener('click', closeCart);
    $('#cartLines')?.addEventListener('click', (event) => { const remove = event.target.closest('[data-remove]'); const change = event.target.closest('[data-qty]'); if (remove) cart.splice(Number(remove.dataset.remove), 1); else if (change) { const item = cart[Number(change.dataset.index)]; if (item) item.qty += Number(change.dataset.qty); cart = cart.filter((entry) => entry.qty > 0); } else return; saveCart(); renderCart(); });
    $('#orderEnquiry')?.addEventListener('click', sendOrder);
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeCart(); });
    setupFit(); renderProducts(); renderCart();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup, { once: true }); else setup();
})();
