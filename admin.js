(() => {
  'use strict';

  const client = window.ShiftFirebase;
  if (!client) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value).replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[character]));
  const empty = () => ({ global: {}, products: {}, siteImages: {}, fitImages: {} });

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'admin.css';
  document.head.appendChild(css);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'admin-launch';
  button.setAttribute('aria-haspopup', 'dialog');
  button.innerHTML = '<span aria-hidden="true">⚙</span><b>Admin</b>';
  document.body.appendChild(button);

  const panel = document.createElement('aside');
  panel.className = 'admin-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Website editor');
  panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML = `<div class="admin-head"><div><span>SITE EDITOR</span><h2>Admin menu</h2></div><button type="button" class="admin-close" aria-label="Close admin menu">×</button></div>
    <div class="admin-lock"><label for="adminEmail">Admin email</label><input id="adminEmail" type="email" autocomplete="username" placeholder="you@example.com"><label for="adminPassword">Password</label><div><input id="adminPassword" type="password" autocomplete="current-password" placeholder="Password"><button type="button" id="adminUnlock">SIGN IN</button></div><p class="admin-message" role="status"></p></div>
    <form class="admin-editor" hidden><p class="admin-message" role="status"></p><button type="button" id="adminSignOut" class="admin-secondary">SIGN OUT</button>
      <label>Editing scope<select id="adminScope"><option value="global">General website text</option><option value="product">Selected product</option></select></label>
      <div class="admin-global"><label>Announcement<input id="adminAnnouncement" maxlength="120"></label><label>Hero title<input id="adminHeroTitle" maxlength="100"></label><label>Hero description<textarea id="adminHeroDescription" maxlength="180"></textarea></label><label>Primary button text<input id="adminHeroButton" maxlength="40"></label><label>Hero image URL<input id="adminHeroImage" type="url" placeholder="https://..."></label><div class="admin-preview"><img id="adminHeroPreview" alt="Hero image preview"><span>Preview</span></div></div>
      <div class="admin-product" hidden><label>Choose product<select id="adminProduct"></select></label><label>Product name<input id="adminName" maxlength="100"></label><label>Price (GH₵)<input id="adminPrice" type="number" min="0" step="1"></label><label>Product label<input id="adminLabel" maxlength="60"></label><label>Photo URL<input id="adminPhoto" type="url" placeholder="https://..."></label><div class="admin-preview"><img id="adminPreview" alt="Product preview"><span>Preview</span></div></div>
      <div class="admin-actions"><button type="button" id="adminReset" class="admin-secondary">RESET SITE OVERRIDES</button><button type="submit" class="admin-save">SAVE CHANGES</button></div></form>`;
  document.body.appendChild(panel);

  let state = empty();

  const lock = message => {
    $('.admin-lock', panel).hidden = false;
    $('.admin-editor', panel).hidden = true;
    $('#adminPassword', panel).value = '';
    $('.admin-lock .admin-message', panel).textContent = message || '';
  };

  button.addEventListener('click', () => { panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); lock(''); });
  $('.admin-close', panel).addEventListener('click', () => { panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); } });

  function applyGlobal() {
    const g = state.global || {};
    if (g.announcement && $('.announcement')) $('.announcement').textContent = g.announcement;
    if (g.heroTitle && $('#home h1')) $('#home h1').textContent = g.heroTitle;
    if (g.heroDescription && $('#home .hero-content>p')) $('#home .hero-content>p').textContent = g.heroDescription;
    if (g.heroButton && $('#home .hero-actions a')) $('#home .hero-actions a').textContent = g.heroButton;
    if (g.heroImage && $('.hero-image')) $('.hero-image').style.backgroundImage = `linear-gradient(rgba(20,24,34,.08),rgba(20,24,34,.08)),url("${g.heroImage.replace(/"/g, '%22')}")`;
  }

  function cardFor(id) { return [...document.querySelectorAll('.product-card')].find(card => card.querySelector('[data-open]')?.dataset.open === id); }
  function applyProduct(id, value) {
    const card = cardFor(id);
    if (!card) return;
    if (value.name && $('.product-name', card)) $('.product-name', card).textContent = value.name;
    if (value.price !== undefined && $('.card-bottom strong', card)) $('.card-bottom strong', card).textContent = `GH₵${Number(value.price).toFixed(2)}`;
    if (value.label && $('.card-meta span', card)) $('.card-meta span', card).textContent = value.label;
    if (value.photo && $('.product-photo img', card)) $('.product-photo img', card).src = value.photo;
  }
  function applyAll() { applyGlobal(); Object.entries(state.products || {}).forEach(([id, value]) => applyProduct(id, value)); }

  function fillGeneral() {
    const g = state.global || {};
    $('#adminAnnouncement').value = g.announcement ?? ($('.announcement')?.textContent.trim() || '');
    $('#adminHeroTitle').value = g.heroTitle ?? ($('#home h1')?.textContent.trim().replace(/\s+/g, ' ') || '');
    $('#adminHeroDescription').value = g.heroDescription ?? ($('#home .hero-content>p')?.textContent.trim() || '');
    $('#adminHeroButton').value = g.heroButton ?? ($('#home .hero-actions a')?.textContent.trim() || 'SHOP COLLECTION');
    $('#adminHeroImage').value = g.heroImage || '';
    $('#adminHeroPreview').src = g.heroImage || '';
  }

  function fillProducts() {
    const select = $('#adminProduct');
    select.innerHTML = [...document.querySelectorAll('.product-card')].map((card, i) => {
      const id = card.querySelector('[data-open]')?.dataset.open || `card-${i}`;
      return `<option value="${esc(id)}">${esc($('.product-name', card)?.textContent.trim() || `Product ${i + 1}`)}</option>`;
    }).join('');
    loadProduct();
  }

  function loadProduct() {
    const id = $('#adminProduct').value;
    const card = cardFor(id);
    const saved = state.products?.[id] || {};
    $('#adminName').value = saved.name ?? ($('.product-name', card)?.textContent.trim() || '');
    $('#adminPrice').value = saved.price ?? (parseFloat($('.card-bottom strong', card)?.textContent.replace(/[^0-9.]/g, '')) || 0);
    $('#adminLabel').value = saved.label ?? ($('.card-meta span', card)?.textContent.trim() || '');
    $('#adminPhoto').value = saved.photo ?? ($('.product-photo img', card)?.src || '');
    $('#adminPreview').src = $('#adminPhoto').value;
  }

  $('#adminUnlock').addEventListener('click', async () => {
    const message = $('.admin-lock .admin-message', panel);
    message.textContent = 'Signing in…';
    try {
      await client.signIn($('#adminEmail').value, $('#adminPassword').value);
      if (!await client.currentAdmin()) {
        await client.signOut();
        throw new Error('This account is not authorized as a site administrator.');
      }
      state = { ...empty(), ...client.settings };
      $('.admin-lock', panel).hidden = true;
      $('.admin-editor', panel).hidden = false;
      fillGeneral();
      fillProducts();
    } catch (error) { message.textContent = error.message || 'Could not sign in.'; }
  });

  $('#adminPassword').addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); $('#adminUnlock').click(); }
  });

  $('#adminSignOut').addEventListener('click', async () => {
    try { await client.signOut(); lock('Signed out.'); }
    catch (error) { $('.admin-editor .admin-message', panel).textContent = error.message; }
  });

  $('#adminScope').addEventListener('change', event => {
    $('.admin-global').hidden = event.target.value !== 'global';
    $('.admin-product').hidden = event.target.value !== 'product';
  });
  $('#adminProduct').addEventListener('change', loadProduct);
  $('#adminHeroImage').addEventListener('input', () => { $('#adminHeroPreview').src = $('#adminHeroImage').value.trim(); });
  $('#adminPhoto').addEventListener('input', () => { $('#adminPreview').src = $('#adminPhoto').value.trim(); });

  $('.admin-editor').addEventListener('submit', async event => {
    event.preventDefault();
    const message = $('.admin-editor .admin-message', panel);
    message.textContent = 'Saving…';
    try {
      let patch;
      if ($('#adminScope').value === 'global') {
        patch = { global: {
          announcement: $('#adminAnnouncement').value.trim(),
          heroTitle: $('#adminHeroTitle').value.trim(),
          heroDescription: $('#adminHeroDescription').value.trim(),
          heroButton: $('#adminHeroButton').value.trim(),
          heroImage: $('#adminHeroImage').value.trim()
        } };
      } else {
        const id = $('#adminProduct').value;
        patch = { products: { ...(state.products || {}), [id]: {
          name: $('#adminName').value.trim(),
          price: Math.max(0, Number($('#adminPrice').value) || 0),
          label: $('#adminLabel').value.trim(),
          photo: $('#adminPhoto').value.trim()
        } } };
      }
      state = await client.saveSettings(patch);
      applyAll();
      message.textContent = 'Changes saved to the public site.';
    } catch (error) { message.textContent = error.message || 'Could not save changes.'; }
  });

  $('#adminReset').addEventListener('click', async () => {
    if (!confirm('Reset general text and product overrides for everyone?')) return;
    try { await client.saveSettings({ global: {}, products: {} }); location.reload(); }
    catch (error) { $('.admin-editor .admin-message', panel).textContent = error.message || 'Could not reset settings.'; }
  });

  client.ready.then(() => {
    state = { ...empty(), ...client.settings };
    applyAll();
  }).catch(() => {});
  client.onSettings(next => { state = { ...empty(), ...next }; applyAll(); });
})();
