// Load the Firebase client module after the existing storefront/admin scripts.
const firebaseClient = document.createElement('script');
firebaseClient.type = 'module';
firebaseClient.src = 'firebase-client.js';
firebaseClient.onerror = () => console.error('SHIFT Firebase client failed to load.');
document.head.appendChild(firebaseClient);

(() => {
  'use strict';

  const CATALOG_STORE = 'shift-gh-catalog-v2';
  const $ = (s, r=document) => r.querySelector(s);

  const fitNames = [
    ['slim', 'Slim build'],
    ['regular', 'Regular build'],
    ['plus', 'Plus build']
  ];

  const read = () => {
    try { return JSON.parse(localStorage.getItem(CATALOG_STORE) || 'null') || []; }
    catch { return []; }
  };

  const write = catalog => {
    try { localStorage.setItem(CATALOG_STORE, JSON.stringify(catalog)); return true; }
    catch { return false; }
  };

  const esc = value => String(value).replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);

  let catalog = read();

  function buildBlock() {
    const scope = $('#adminScope');
    const productSection = $('.admin-product');
    if (!scope || !productSection) return false;

    if (!scope.querySelector('option[value="catalog"]')) {
      scope.insertAdjacentHTML('beforeend', '<option value="catalog">Clothes / product slots</option>');
    }

    if (!$('#catalogAdmin')) {
      const block = document.createElement('section');
      block.id = 'catalogAdmin';
      block.className = 'catalog-admin';
      block.hidden = true;
      block.innerHTML = `
        <h3>Clothes slots</h3>
        <label>Choose slot<select id="catalogSlotSelect"></select></label>
        <div class="admin-actions">
          <button type="button" id="catalogAdd" class="admin-save">ADD CLOTH SLOT</button>
          <button type="button" id="catalogRemove" class="admin-secondary">REMOVE SELECTED</button>
        </div>
        <label>Cloth name<input id="catalogName" maxlength="100"></label>
        <label>Label / category text<input id="catalogLabel" maxlength="60"></label>
        <label>Price (GH₵)<input id="catalogPrice" type="number" min="0" step="1"></label>
        <label>Main cloth photo URL<input id="catalogPhoto" type="url" placeholder="https://..."></label>
        <div class="admin-preview"><img id="catalogPhotoPreview" alt="Main cloth photo preview"><span>Preview</span></div>
        ${fitNames.map(([key, label]) => `
          <fieldset class="catalog-fit-field">
            <legend>${esc(label)}</legend>
            <label>Independent ${esc(label)} photo URL
              <input id="catalogFit${key}" type="url" placeholder="https://...">
            </label>
            <div class="admin-preview"><img id="catalogFitPreview${key}" alt="${esc(label)} preview"><span>Preview</span></div>
            <label>Crop left / right
              <input id="catalogFitX${key}" type="range" min="0" max="100" value="50">
            </label>
            <label>Crop up / down
              <input id="catalogFitY${key}" type="range" min="0" max="100" value="35">
            </label>
          </fieldset>
        `).join('')}
      `;
      productSection.appendChild(block);
    }

    const scopeChanged = () => {
      const catalogMode = scope.value === 'catalog';
      $('.admin-global').hidden = scope.value !== 'global';
      productSection.hidden = scope.value !== 'catalog' && scope.value !== 'product';
      $('#catalogAdmin').hidden = !catalogMode;
    };

    scope.addEventListener('change', scopeChanged);
    scopeChanged();

    const slot = $('#catalogSlotSelect');

    function fillSlots() {
      slot.innerHTML = catalog.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
      if (catalog.length && !slot.value) slot.value = catalog[0].id;
      fillSlot();
    }

    function fillSlot() {
      const p = catalog.find(item => item.id === slot.value);
      if (!p) return;

      $('#catalogName').value = p.name || '';
      $('#catalogLabel').value = p.label || '';
      $('#catalogPrice').value = p.price || 0;
      $('#catalogPhoto').value = p.photo || '';
      $('#catalogPhotoPreview').src = p.photo || '';

      p.fit = p.fit || {};
      fitNames.forEach(([key]) => {
        const fit = p.fit[key] || {url:'', x:50, y:35};
        $(`#catalogFit${key}`).value = fit.url || '';
        $(`#catalogFitPreview${key}`).src = fit.url || '';
        $(`#catalogFitX${key}`).value = fit.x ?? 50;
        $(`#catalogFitY${key}`).value = fit.y ?? 35;
      });
    }

    slot.addEventListener('change', fillSlot);

    $('#catalogPhoto').addEventListener('input', e => {
      $('#catalogPhotoPreview').src = e.target.value.trim();
    });

    fitNames.forEach(([key]) => {
      $(`#catalogFit${key}`).addEventListener('input', e => {
        $(`#catalogFitPreview${key}`).src = e.target.value.trim();
      });
    });

    $('#catalogAdd').addEventListener('click', () => {
      const id = `custom-${Date.now()}`;
      catalog.push({
        id,
        name: `New cloth ${catalog.length + 1}`,
        price: 0,
        label: 'NEW / SHIFT.GH',
        photo: '',
        category: 'tops',
        fit: Object.fromEntries(fitNames.map(([key]) => [key, {url:'', x:50, y:35}]))
      });
      write(catalog);
      fillSlots();
      slot.value = id;
      fillSlot();
    });

    $('#catalogRemove').addEventListener('click', () => {
      if (!slot.value || !confirm('Remove this cloth slot from the page?')) return;
      catalog = catalog.filter(p => p.id !== slot.value);
      write(catalog);
      fillSlots();
    });

    $('.admin-editor').addEventListener('submit', () => {
      if (scope.value !== 'catalog') return;

      const p = catalog.find(item => item.id === slot.value);
      if (!p) return;

      p.name = $('#catalogName').value.trim() || p.name;
      p.label = $('#catalogLabel').value.trim() || p.label;
      p.price = Math.max(0, Number($('#catalogPrice').value) || 0);
      p.photo = $('#catalogPhoto').value.trim();

      p.fit = p.fit || {};
      fitNames.forEach(([key]) => {
        p.fit[key] = {
          url: $(`#catalogFit${key}`).value.trim(),
          x: Number($(`#catalogFitX${key}`).value) || 50,
          y: Number($(`#catalogFitY${key}`).value) || 35
        };
      });

      write(catalog);
      $('.admin-editor .admin-message').textContent = 'Cloth slot and fit photos saved.';

      const grid = $('#productGrid');
      if (grid) {
        const card = [...grid.querySelectorAll('[data-slot]')].find(item => item.dataset.slot === p.id);
        if (card) {
          const img = card.querySelector('.product-photo img');
          if (img) img.src = p.photo;
          const name = card.querySelector('.product-name');
          if (name) name.textContent = p.name;
          const price = card.querySelector('.card-bottom strong');
          if (price) price.textContent = `GH₵${p.price.toFixed(2)}`;
        }
      }
    }, true);

    fillSlots();
    return true;
  }

  function start() {
    if (buildBlock()) return;
    const observer = new MutationObserver(() => {
      if (buildBlock()) observer.disconnect();
    });
    observer.observe(document.body, {childList:true, subtree:true});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, {once:true});
  } else {
    start();
  }
})();
