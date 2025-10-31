const API = {
  products: '/api/products',
  cart: '/api/cart',
  checkout: '/api/orders/checkout',
  support: '/api/support'
};

// Basic DOM helpers
const qs = (s) => document.querySelector(s);
const qsa = (s) => document.querySelectorAll(s);

const state = { products: [], cart: [], viewing: 'products' };

async function fetchProducts() {
  const res = await fetch(API.products);
  state.products = await res.json();
}

function renderProducts() {
  const el = qs('#products');
  el.innerHTML = '';
  state.products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    const imgSrc = p.image || `https://via.placeholder.com/400x240/111111/ffffff?text=${encodeURIComponent(p.name)}`;
    card.innerHTML = `
      <img src="${imgSrc}" alt="${escapeHtml(p.name)}" />
      <h3>${escapeHtml(p.name)}</h3>
      <div class="muted">${escapeHtml(p.description || '')}</div>
      <div class="price">$${Number(p.price).toFixed(2)}</div>
      <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center">
        <div class="qty-control">
          <button class="qty-btn" data-action="dec" data-id="${p.id}">-</button>
          <input type="number" id="qty-${p.id}" min="1" max="${p.stock || 999}" value="1" />
          <button class="qty-btn" data-action="inc" data-id="${p.id}">+</button>
        </div>
        <button class="btn btn-pink add-to-cart" data-id="${p.id}">Buy</button>
      </div>
    `;
    el.appendChild(card);
  });
}

function escapeHtml(str){ return String(str).replace(/[&<>"']/g, s=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[s])); }

async function addToCart(productId){
  // simple demo uses userId=1
  const qtyInput = qs(`#qty-${productId}`);
  const qty = qtyInput ? Math.max(1, Number(qtyInput.value || 1)) : 1;
  const body = { userId: 1, productId: Number(productId), quantity: qty };
  const res = await fetch(API.cart, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (res.ok){
    await loadCart();
    // quick visual feedback
    const origBtn = document.querySelector(`.add-to-cart[data-id="${productId}"]`);
    if (origBtn){ origBtn.textContent = 'Added'; setTimeout(()=>origBtn.textContent='Buy',700); }
  } else {
    const err = await res.json();
    alert(err.error || 'Could not add to cart');
  }
}

async function loadCart(){
  const res = await fetch('/api/cart/1');
  state.cart = await res.json();
  qs('#cart-count').textContent = state.cart.reduce((s,i)=>s+i.quantity,0);
  renderCart();
}

function renderCart(){
  const el = qs('#cart');
  if (!el) return;
  if (state.viewing !== 'cart') { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  el.innerHTML = '<h2>Your Cart</h2>';
  if (state.cart.length === 0){ el.innerHTML += '<div>Your cart is empty</div>'; return; }
  state.cart.forEach(item => {
    const row = document.createElement('div');
    row.className = 'cart-item';
    const imgSrc = (item.Product && item.Product.image) || `https://via.placeholder.com/160x120/111111/ffffff?text=${encodeURIComponent(item.Product.name)}`;
    row.innerHTML = `
      <div class="left">
        <img src="${imgSrc}" alt="${escapeHtml(item.Product.name)}" />
        <div class="meta">
          <div><strong>${escapeHtml(item.Product.name)}</strong></div>
          <div class="muted">$${Number(item.Product.price).toFixed(2)} each</div>
        </div>
      </div>
      <div class="actions">
        <div class="qty-control">
          <button class="qty-btn dec" data-id="${item.id}">-</button>
          <input type="number" class="qty-input" data-id="${item.id}" min="1" value="${item.quantity}" />
          <button class="qty-btn inc" data-id="${item.id}">+</button>
        </div>
        <div style="min-width:110px;text-align:right">
          <div>Subtotal</div>
          <div class="price">$${(Number(item.Product.price)*item.quantity).toFixed(2)}</div>
          <button class="btn btn-white small remove" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `;
    el.appendChild(row);
  });
  const total = state.cart.reduce((s,i)=>s+Number(i.Product.price)*i.quantity,0);
  const footer = document.createElement('div');
  footer.style.marginTop='12px';
  footer.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center">
      <strong style="color:var(--green-yellow)">Total: $${total.toFixed(2)}</strong>
      <button id="checkout-btn" class="btn btn-pink" ${state.cart.length===0? 'disabled' : ''}>Checkout</button>
    </div>
  `;
  el.appendChild(footer);
}

async function removeCartItem(id){
  const res = await fetch('/api/cart/'+id, { method: 'DELETE' });
  if (res.ok){ await loadCart(); } else { alert('Could not remove item'); }
}

async function doCheckout(){
  const res = await fetch(API.checkout, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ userId: 1 }) });
  const data = await res.json();
  if (res.ok){
    alert('Order placed! Order #' + data.invoice.orderId + '\nTotal: $' + data.invoice.total.toFixed(2));
    await fetchProducts(); renderProducts(); await loadCart();
  } else {
    alert(data.error || 'Checkout failed');
  }
}

// Chat widget
async function sendSupportMessage(name, text){
  const res = await fetch(API.support, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name, text }) });
  return res.ok;
}

// Event wiring
document.addEventListener('click', (e)=>{
  if (e.target.matches('.add-to-cart')){ addToCart(e.target.dataset.id); }
  if (e.target.matches('.qty-btn')){
    const action = e.target.dataset.action || (e.target.classList.contains('inc') ? 'inc' : (e.target.classList.contains('dec') ? 'dec' : null));
    const id = e.target.dataset.id;
    if (!action || !id) return;
    const input = qs(`#qty-${id}`) || qs(`.qty-input[data-id="${id}"]`);
    if (!input) return;
    const cur = Number(input.value || 1);
    if (action === 'inc') input.value = Math.max(1, cur + 1);
    if (action === 'dec') input.value = Math.max(1, cur - 1);
  }
  if (e.target.matches('#view-cart')){ state.viewing='cart'; renderCart(); qs('#products').classList.add('hidden'); qs('#cart').classList.remove('hidden'); }
  if (e.target.matches('#view-products')){ state.viewing='products'; qs('#products').classList.remove('hidden'); qs('#cart').classList.add('hidden'); }
  if (e.target.matches('.remove')){ removeCartItem(e.target.dataset.id); }
  if (e.target.matches('#checkout-btn')){ doCheckout(); }
  if (e.target.matches('#open-chat')){ qs('#chat-modal').classList.remove('hidden'); }
  if (e.target.matches('#close-chat')){ qs('#chat-modal').classList.add('hidden'); }
});

document.addEventListener('submit', async (e)=>{
  if (e.target.id === 'chat-form'){
    e.preventDefault();
    const name = qs('#chat-name').value.trim();
    const text = qs('#chat-text').value.trim();
    if (!name || !text) return alert('Please enter name and message');
    const ok = await sendSupportMessage(name, text);
    if (ok){
      qs('#chat-text').value='';
      const m = document.createElement('div'); m.textContent = `You: ${text}`; m.style.marginBottom='8px'; qs('#chat-messages').appendChild(m);
    } else alert('Failed to send message');
  }
  
  // cart quantity update via inline number input
  if (e.target.classList && e.target.classList.contains('qty-input')){
    e.preventDefault();
    const id = e.target.dataset.id;
    const qty = Number(e.target.value || 1);
    if (id){
      fetch('/api/cart/'+id, { method: 'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ quantity: qty }) }).then(r=>{ if (r.ok) loadCart(); else r.json().then(x=>alert(x.error||'Could not update')) });
    }
  }
});

// also listen for change on qty-inputs (delegated)
document.addEventListener('change', (e)=>{
  if (e.target.matches('.qty-input')){
    const id = e.target.dataset.id;
    const qty = Number(e.target.value || 1);
    if (id){
      fetch('/api/cart/'+id, { method: 'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ quantity: qty }) }).then(r=>{ if (r.ok) loadCart(); else r.json().then(x=>alert(x.error||'Could not update')) });
    }
  }
});

// increment/decrement in cart: handle clicks specifically
document.addEventListener('click', (e)=>{
  if (e.target.matches('.inc') || e.target.matches('.dec')){
    const id = e.target.dataset.id;
    const input = qs(`.qty-input[data-id="${id}"]`);
    if (!input) return;
    const cur = Number(input.value || 1);
    const newQty = e.target.matches('.inc') ? cur+1 : Math.max(1, cur-1);
    input.value = newQty;
    fetch('/api/cart/'+id, { method: 'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ quantity: newQty }) }).then(r=>{ if (r.ok) loadCart(); else r.json().then(x=>alert(x.error||'Could not update')) });
  }
});

// Boot
(async function init(){
  await fetchProducts();
  renderProducts();
  await loadCart();
})();
