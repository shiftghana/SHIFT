(() => {
  'use strict';
  const client = window.ShiftFirebase;
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  if (!client) return;
  const selectorFor = element => element.id ? `#${CSS.escape(element.id)}` : element.tagName.toLowerCase();
  const collect = () => {
    const found = [];
    document.querySelectorAll('img, body *').forEach(element => {
      if (element.closest('.admin-panel, #productGrid, #productDialog, #cartDrawer')) return;
      if (element.tagName === 'IMG') found.push({ key:`img:${selectorFor(element)}`, label:`Image — ${element.alt || element.className || 'image'}`, element, original:element.getAttribute('src') || element.src, kind:'image' });
      else { const bg = getComputedStyle(element).backgroundImage; if (bg && bg !== 'none') found.push({ key:`background:${selectorFor(element)}`, label:`Background — ${element.id || element.className || element.tagName}`, element, original:bg, kind:'background' }); }
    });
    return found;
  };
  let items = [], target, url, preview;
  function apply(saved) { items = collect(); items.forEach(item => { if (!saved[item.key]) return; if (item.kind === 'image') item.element.src = saved[item.key]; else item.element.style.backgroundImage = `url("${saved[item.key].replace(/"/g,'%22')}")`; }); }
  function selected() {
    if (!items.length || !target) return;
    const item = items[Number(target.value) || 0], saved = client.settings.siteImages || {};
    url.value = saved[item.key] || (item.kind === 'image' ? item.element.src : ''); preview.src = url.value || item.element.src || '';
  }
  function install() {
    const section = $('.admin-global'); if (!section || $('#adminSiteImages')) return;
    const box = document.createElement('section'); box.id = 'adminSiteImages'; box.innerHTML = `<h3>Website images and backgrounds</h3><p>Use a public HTTPS image URL. Changes are shared across the storefront.</p><label for="adminSiteImageTarget">Image or background</label><select id="adminSiteImageTarget"></select><label for="adminSiteImageUrl">Image URL</label><input id="adminSiteImageUrl" type="url" placeholder="https://..."><div class="admin-preview"><img id="adminSiteImagePreview" alt="Image preview"><span>Preview</span></div><div class="admin-actions"><button type="button" id="adminSiteImageSave" class="admin-save">SAVE IMAGE</button><button type="button" id="adminSiteImageReset" class="admin-secondary">RESTORE ORIGINAL</button></div><p id="adminSiteImageMessage" role="status"></p>`;
    section.append(box); target = $('#adminSiteImageTarget'); url = $('#adminSiteImageUrl'); preview = $('#adminSiteImagePreview');
    const refresh = () => { items = collect(); target.innerHTML = items.map((item,i)=>`<option value="${i}">${esc(item.label)}</option>`).join(''); selected(); };
    refresh(); target.addEventListener('change', selected); url.addEventListener('input',()=>preview.src=url.value.trim());
    $('#adminSiteImageSave').addEventListener('click', async () => { const item=items[Number(target.value)], message=$('#adminSiteImageMessage'), value=url.value.trim(); if(!item)return; if(!/^https:\/\//i.test(value)){message.textContent='Enter a complete HTTPS image URL.';return;} try { await client.saveSettings({siteImages:{...(client.settings.siteImages||{}),[item.key]:value}}); if(item.kind==='image')item.element.src=value;else item.element.style.backgroundImage=`url("${value.replace(/"/g,'%22')}")`; message.textContent='Image saved for all visitors.'; } catch(error){message.textContent=error.message;} });
    $('#adminSiteImageReset').addEventListener('click', async () => { const item=items[Number(target.value)], message=$('#adminSiteImageMessage'); if(!item)return; const values={...(client.settings.siteImages||{})}; delete values[item.key]; try { await client.saveSettings({siteImages:values}); if(item.kind==='image')item.element.src=item.original||'';else item.element.style.backgroundImage=item.original||'none'; selected(); message.textContent='Original image restored.'; } catch(error){message.textContent=error.message;} });
  }
  client.ready.then(()=>{apply(client.settings.siteImages||{});install();});
  client.onSettings(settings=>apply(settings.siteImages||{}));
  const observer = new MutationObserver(install); observer.observe(document.documentElement,{childList:true,subtree:true});
})();
