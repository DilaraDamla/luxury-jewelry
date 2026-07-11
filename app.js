const PRODUCTS = [
  { id: 'solstice', name: 'Solstice Diamond Ring', price: 4800, category: 'Diamond', image: 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=1600&q=92', description: 'A singular, brilliant-cut diamond held in a sculptural 18k recycled yellow-gold setting. Its quiet radiance is designed to be worn every day.' },
  { id: 'serpent', name: 'Serpent Gold Ring', price: 2200, category: 'Rings', image: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=1600&q=92', description: 'An organic golden curve, polished by hand to feel as natural as a second skin.' },
  { id: 'orbit', name: 'Orbit Diamond Hoops', price: 1950, category: 'Earrings', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1600&q=92', description: 'Fine diamonds trace a precise arc of recycled gold, bringing light to every movement.' },
  { id: 'celeste', name: 'Céleste Pendant', price: 2750, category: 'Necklaces', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1600&q=92', description: 'A delicate pendant with a celestial presence, designed to rest close to the heart.' },
  { id: 'muse', name: 'Muse Pearl Drop', price: 1650, category: 'Earrings', image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1600&q=92', description: 'Luminous pearl drops meet clean gold lines in a study of soft contrast.' },
  { id: 'lumiere', name: 'Lumière Tennis Necklace', price: 6200, category: 'Diamond', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1600&q=92', description: 'An uninterrupted river of responsibly sourced diamonds, made to catch the light.' },
  { id: 'arc', name: 'Arc Signet Ring', price: 1800, category: 'Rings', image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1600&q=92', description: 'A modern signet with a softened profile and an intimate, substantial weight.' },
  { id: 'halo', name: 'Halo Pearl Necklace', price: 2450, category: 'Necklaces', image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1600&q=92', description: 'A luminous pearl composition that frames the collarbone with effortless grace.' }
];

const CART_KEY = 'aurelia-cart';
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
const productById = id => PRODUCTS.find(product => product.id === id);

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
}

function saveCart(cart) { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

function showToast(message) {
  const toast = $('.toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove('show'), 2800);
}

function updateCartCount() {
  const quantity = getCart().reduce((total, item) => total + item.qty, 0);
  $$('.cart-count').forEach(counter => { counter.textContent = quantity; });
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find(entry => entry.id === id);
  if (item) item.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart(cart);
  updateCartCount();
  showToast('Added to your bag');
}

function productCard(product) {
  return `<article class="product-card"><a class="product-photo" href="product.html?id=${product.id}"><img src="${product.image}" alt="${product.name}" loading="lazy"></a><button class="quick-add" data-add="${product.id}">Add to bag</button><div class="product-meta"><h3>${product.name}</h3><p>${money(product.price)}</p></div></article>`;
}

function renderProductGrids(products = PRODUCTS) {
  const currentProduct = new URLSearchParams(window.location.search).get('id');
  $$('[data-products]').forEach(grid => {
    let collection = products;
    if (grid.closest('.related')) collection = PRODUCTS.filter(product => product.id !== currentProduct).slice(0, 3);
    else if (grid.dataset.limit) collection = collection.slice(0, Number(grid.dataset.limit));
    grid.innerHTML = collection.map(productCard).join('');
  });
}

function renderCart() {
  const root = $('.cart-items');
  if (!root) return;
  const cart = getCart().filter(item => productById(item.id));
  const total = cart.reduce((sum, item) => sum + productById(item.id).price * item.qty, 0);
  root.innerHTML = cart.length
    ? cart.map(item => {
      const product = productById(item.id);
      return `<article class="cart-item"><img src="${product.image}" alt="${product.name}"><div><h3>${product.name}</h3><p>${product.category}</p><div class="cart-quantity" aria-label="Quantity for ${product.name}"><button data-decrease="${product.id}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-increase="${product.id}" aria-label="Increase quantity">+</button></div><button class="remove" data-remove="${product.id}">Remove</button></div><strong>${money(product.price * item.qty)}</strong></article>`;
    }).join('')
    : '<div class="empty-cart"><h2>Your bag is waiting.</h2><a class="link-arrow" href="collections.html">Explore the collection <span>→</span></a></div>';
  $$('.subtotal, .total-price').forEach(element => { element.textContent = money(total); });
}

function hydrateProductDetail() {
  const root = $('[data-product-detail]');
  if (!root) return;
  const id = new URLSearchParams(window.location.search).get('id') || 'solstice';
  const product = productById(id) || productById('solstice');
  const info = $('.product-info', root);
  const images = $$('.product-images img', root);
  const complementaryImage = PRODUCTS[(PRODUCTS.indexOf(product) + 1) % PRODUCTS.length].image;

  document.title = `${product.name} — AURELIA`;
  $('.eyebrow', info).textContent = `The ${product.category} collection`;
  $('h1', info).textContent = product.name;
  $('.price', info).textContent = money(product.price);
  $('.description', info).textContent = product.description;
  $('[data-add]', info).dataset.add = product.id;
  $('[data-add]', info).textContent = `Add to bag — ${money(product.price)}`;
  const isRing = product.category === 'Rings' || product.id === 'solstice';
  $('fieldset', info).hidden = !isRing;
  const material = product.category === 'Diamond' ? '18k recycled yellow gold · responsibly sourced diamonds' : product.category === 'Necklaces' ? '18k recycled yellow gold · hand-finished chain' : '18k recycled yellow gold · handmade in Paris';
  $('.product-info details p', root).textContent = `${material} · Hand-finished in our Paris atelier.`;
  if (images[0]) { images[0].src = product.image; images[0].alt = product.name; }
  if (images[1]) { images[1].src = complementaryImage; images[1].alt = `${product.name} detail`; }
}

function setActiveFilter(category) {
  $$('.filter').forEach(button => button.classList.toggle('active', button.dataset.filter === category));
  renderProductGrids(category === 'All' ? PRODUCTS : PRODUCTS.filter(product => product.category === category));
}

function renderSearch(query) {
  const results = $('.search-results');
  if (!results) return;
  const normalized = query.trim().toLowerCase();
  results.innerHTML = normalized ? PRODUCTS.filter(product => `${product.name} ${product.category}`.toLowerCase().includes(normalized)).map(productCard).join('') : '';
}

function setMenuState(isOpen) {
  const header = $('.site-header');
  const trigger = $('.menu-toggle');
  header?.classList.toggle('menu-open', isOpen);
  document.body.classList.toggle('menu-active', isOpen);
  trigger?.setAttribute('aria-expanded', String(isOpen));
}

function bindInteractions() {
  document.addEventListener('click', event => {
    const addButton = event.target.closest('[data-add]');
    const removeButton = event.target.closest('[data-remove]');
    const increaseButton = event.target.closest('[data-increase]');
    const decreaseButton = event.target.closest('[data-decrease]');
    if (addButton) addToCart(addButton.dataset.add);
    if (increaseButton) addToCart(increaseButton.dataset.increase);
    if (decreaseButton) {
      const cart = getCart();
      const item = cart.find(entry => entry.id === decreaseButton.dataset.decrease);
      if (!item) return;
      if (item.qty > 1) item.qty -= 1;
      else cart.splice(cart.indexOf(item), 1);
      saveCart(cart);
      updateCartCount(); renderCart();
    }
    if (removeButton) {
      saveCart(getCart().filter(item => item.id !== removeButton.dataset.remove));
      updateCartCount(); renderCart(); showToast('Removed from bag');
    }
    if (event.target.closest('.search-toggle')) $('.search-panel')?.classList.add('open');
    if (event.target.closest('.close-search')) $('.search-panel')?.classList.remove('open');
    if (event.target.closest('.menu-toggle')) setMenuState(!$('.site-header')?.classList.contains('menu-open'));
    if (event.target.closest('.site-header nav a')) setMenuState(false);
    if (event.target.closest('.checkout')) showToast('Checkout is ready for secure payment');
  });

  $$('.filter').forEach(button => button.addEventListener('click', () => setActiveFilter(button.dataset.filter)));
  $('.search-input')?.addEventListener('input', event => renderSearch(event.target.value));
  $('.subscribe')?.addEventListener('submit', event => { event.preventDefault(); event.currentTarget.reset(); showToast('Welcome to AURELIA'); });
  $('.contact-form')?.addEventListener('submit', event => { event.preventDefault(); event.currentTarget.reset(); showToast('Your message has been sent'); });
  $$('.sizes button').forEach(button => button.addEventListener('click', () => { $('.sizes .selected')?.classList.remove('selected'); button.classList.add('selected'); }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { $('.search-panel')?.classList.remove('open'); setMenuState(false); } });
}

function initialiseReveal() {
  const items = $$('.reveal');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { items.forEach(item => item.classList.add('visible')); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  }), { threshold: 0.16, rootMargin: '0px 0px -6%' });
  items.forEach((item, index) => { item.style.setProperty('--reveal-delay', `${(index % 3) * 70}ms`); observer.observe(item); });
}

function initialise() {
  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap';
  document.head.append(font);
  $('.menu-toggle')?.setAttribute('aria-expanded', 'false');
  hydrateProductDetail();
  renderProductGrids();
  renderCart();
  updateCartCount();
  bindInteractions();
  initialiseReveal();
  const category = new URLSearchParams(window.location.search).get('category');
  if (category && $('.filter')) setActiveFilter(category);
  window.addEventListener('load', () => $('.loader')?.classList.add('hide'));
}

initialise();
