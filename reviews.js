(() => {
  'use strict';
  const KEY = 'shift-gh-reviews-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const readReviews = () => { try { const data = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(data) ? data : []; } catch { return []; } };
  const form = $('#reviewForm');
  const productSelect = $('#reviewProduct');
  const list = $('#reviewList');
  if (!form || !productSelect || !list) return;

  function syncProducts() {
    const current = productSelect.value;
    const names = [...new Set([...document.querySelectorAll('#productGrid .product-name')].map((node) => node.textContent.trim()).filter(Boolean))];
    productSelect.innerHTML = '<option value="">Choose a piece</option>' + names.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
    if (names.includes(current)) productSelect.value = current;
  }
  function render() {
    const reviews = readReviews();
    if (!reviews.length) {
      list.innerHTML = '<div class="review-empty"><span class="review-stars">★★★★★</span><p>Be the first to share a SHIFT review.</p></div>';
      return;
    }
    list.innerHTML = reviews.slice(0, 30).map((review) => `<article class="review-card"><div class="review-card-top"><strong>${escapeHtml(review.name)}</strong><time>${escapeHtml(review.date)}</time></div><p class="review-stars" aria-label="${review.rating} out of 5 stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</p><h3>${escapeHtml(review.product)}</h3><p>${escapeHtml(review.text)}</p></article>`).join('');
  }
  syncProducts();
  const grid = $('#productGrid');
  if (grid) new MutationObserver(syncProducts).observe(grid, { childList: true, subtree: true });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const reviews = readReviews();
    reviews.unshift({ name: String(data.get('name')).trim(), product: String(data.get('product')).trim(), rating: Math.max(1, Math.min(5, Number(data.get('rating')) || 5)), text: String(data.get('review')).trim(), date: new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium' }).format(new Date()) });
    try { localStorage.setItem(KEY, JSON.stringify(reviews.slice(0, 100))); }
    catch { const message = $('#reviewMessage'); if (message) message.textContent = 'Could not save your review in this browser.'; return; }
    form.reset();
    const message = $('#reviewMessage'); if (message) message.textContent = 'Thanks — your review has been added on this device.';
    render();
  });
  render();
})();
