const DEFAULT_PRODUCTS = [
  {id:1, title:'"Walk By Faith" Essential Hoodie', category:'HOODIES', theme:'Faith & Courage', price:52.00, graphic_text:'WALK BY FAITH', verse:'2 Corinthians 5:7', bg_color:'#1f4e56', featured:true, description:'400gsm heavyweight organic brushed cotton hoodie. Relaxed unisex UK fit.'},
  {id:2, title:'"Be Still" Crewneck Sweatshirt', category:'SWEATSHIRTS', theme:'Peace & Rest', price:44.00, graphic_text:'BE STILL & KNOW', verse:'Psalm 46:10', bg_color:'#2d4739', featured:true, description:'350gsm soft-touch loopback fleece sweatshirt with tonal chest print.'},
  {id:3, title:'"Grace Upon Grace" Heavyweight Tee', category:'T-SHIRTS', theme:'Grace & Hope', price:28.00, graphic_text:'GRACE UPON GRACE', verse:'John 1:16', bg_color:'#5c4738', featured:true, description:'240gsm combed ringspun cotton boxy tee. Pre-shrunk and built to last.'},
  {id:4, title:'"Shepherd" Speckled Ceramic Mug', category:'HOMEWARE', theme:'Psalms', price:14.00, graphic_text:'THE LORD IS MY SHEPHERD', verse:'Psalm 23:1', bg_color:'#6e5849', featured:false, description:'350ml stoneware mug with satin glaze. Dishwasher and microwave safe.'},
  {id:5, title:'"Selah" Linen Prayer Journal', category:'STATIONERY', theme:'Psalms', price:18.00, graphic_text:'SELAH', verse:'Pause & Reflect', bg_color:'#3d4a5d', featured:true, description:'A5 woven linen hardcover journal with 160 pages of 120gsm cream paper.'}
];

window.App = {
  sb: null,
  user: null,
  isAdmin: false,
  products: [],
  cart: JSON.parse(localStorage.getItem('dev_cart') || '[]'),
  promo: JSON.parse(localStorage.getItem('dev_promo') || 'null')
};

function initSupabase(){
  if(window.SUPABASE_URL && window.SUPABASE_ANON_KEY && !window.SUPABASE_URL.includes('YOUR_PROJECT') && window.supabase){
    App.sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  }
}

function toast(msg){
  let t = document.getElementById('siteToast');
  if(!t){
    t = document.createElement('div');
    t.id = 'siteToast';
    t.style.cssText = 'position:fixed;bottom:1.2rem;right:1.2rem;background:#1d2b2e;color:#fff;padding:.75rem 1.1rem;border-radius:8px;font-size:.86rem;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.22);transition:opacity .25s';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(window._tTimer);
  window._tTimer = setTimeout(() => { t.style.opacity = '0'; }, 3200);
}

async function fetchProducts(){
  if(App.sb){
    const {data, error} = await App.sb.from('products').select('*').order('id', {ascending:true});
    if(!error && data && data.length){ App.products = data; return data; }
  }
  App.products = DEFAULT_PRODUCTS;
  return DEFAULT_PRODUCTS;
}

function productCardHTML(p){
  const isClothing = ['HOODIES','SWEATSHIRTS','T-SHIRTS'].includes(p.category);
  const sizes = isClothing ? ['S','M','L','XL','2XL'] : ['Standard'];
  const art = p.image_url
    ? `<img src="${p.image_url}" alt="${p.title}" style="width:100%;height:230px;object-fit:cover;display:block">`
    : `<div style="height:230px;background:${p.bg_color||'#215a63'};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:1.2rem;text-align:center">
         <div style="font-family:Georgia,serif;font-size:1.15rem;letter-spacing:.08em;font-weight:700">${p.graphic_text||p.title}</div>
         <div style="font-size:.75rem;opacity:.82;margin-top:.35rem">${p.verse||''}</div>
       </div>`;
  return `
    <div class="card" style="background:#fff;border:1px solid var(--bdr);border-radius:12px;overflow:hidden;display:flex;flex-direction:column">
      <a href="product.html?id=${p.id}" style="text-decoration:none;color:inherit">${art}</a>
      <div style="padding:1rem;display:flex;flex-direction:column;gap:.45rem;flex:1">
        <div style="display:flex;justify-content:space-between;font-size:.7rem;letter-spacing:.12em;color:var(--gold);font-weight:700">
          <span>${p.category}</span><span>${p.theme||''}</span>
        </div>
        <a href="product.html?id=${p.id}" style="text-decoration:none;color:inherit;font-weight:700;font-size:.96rem">${p.title}</a>
        <div style="font-weight:700;font-size:.95rem">£${Number(p.price).toFixed(2)}</div>
        <div style="margin-top:auto;padding-top:.55rem;display:flex;gap:.45rem">
          <select id="sz-${p.id}" style="padding:.42rem;border:1px solid var(--bdr);border-radius:6px;font-size:.82rem">
            ${sizes.map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
          <button class="btn gold" style="flex:1;padding:.45rem .7rem;font-size:.82rem" onclick="quickAdd(${p.id})">Add to Basket</button>
        </div>
      </div>
    </div>`;
}

function quickAdd(id){
  const p = App.products.find(x => Number(x.id) === Number(id));
  if(!p) return;
  const sel = document.getElementById('sz-' + id);
  const size = sel ? sel.value : 'Standard';
  addToCart(p, size, 1);
}

function addToCart(p, size='M', qty=1){
  const key = `${p.id}__${size}`;
  const found = App.cart.find(i => i.key === key);
  if(found) found.qty += qty;
  else App.cart.push({key, id:p.id, title:p.title, price:Number(p.price), size, qty});
  saveCart();
  toast(`Added ${p.title} (${size}) to basket`);
}

function saveCart(){
  localStorage.setItem('dev_cart', JSON.stringify(App.cart));
  updateCartBadge();
  renderDrawer();
}

function updateCartBadge(){
  const el = document.getElementById('cartCount');
  if(el) el.textContent = App.cart.reduce((s,i)=>s+i.qty, 0);
}

function toggleCart(open){
  const d = document.getElementById('cartDrawer');
  if(!d) return;
  d.style.display = open ? 'flex' : 'none';
  if(open) renderDrawer();
}

function cartTotals(){
  const sub = App.cart.reduce((s,i)=>s + i.price*i.qty, 0);
  let disc = 0;
  if(App.promo && sub >= Number(App.promo.min_spend || 0)){
    disc = +(sub * (Number(App.promo.percent_off)/100)).toFixed(2);
  }
  const afterDisc = Math.max(0, sub - disc);
  const ship = (afterDisc === 0 || afterDisc >= 60) ? 0 : 4.50;
  return {sub, disc, ship, total: +(afterDisc + ship).toFixed(2)};
}

async function applyPromo(){
  const inp = document.getElementById('promoIn');
  const code = (inp ? inp.value : '').trim().toUpperCase();
  if(!code) return toast('Enter a discount code');

  let found = null;
  if(App.sb){
    const {data} = await App.sb.from('discount_codes').select('*').eq('code', code).eq('active', true).maybeSingle();
    if(data) found = data;
  }
  if(!found && code === 'WELCOME10') found = {code:'WELCOME10', percent_off:10, min_spend:0};
  if(!found && code === 'YOUTH15') found = {code:'YOUTH15', percent_off:15, min_spend:100};

  if(!found) return toast('Invalid or expired discount code');
  const {sub} = cartTotals();
  if(sub < Number(found.min_spend || 0)){
    return toast(`Code ${found.code} requires £${Number(found.min_spend).toFixed(2)} minimum spend`);
  }
  App.promo = found;
  localStorage.setItem('dev_promo', JSON.stringify(found));
  renderDrawer();
  toast(`Applied ${found.code} (${found.percent_off}% off)!`);
}

function clearPromo(){
  App.promo = null;
  localStorage.removeItem('dev_promo');
  renderDrawer();
}

function changeQty(key, delta){
  const it = App.cart.find(i => i.key === key);
  if(!it) return;
  it.qty += delta;
  if(it.qty <= 0) App.cart = App.cart.filter(i => i.key !== key);
  saveCart();
}

function renderDrawer(){
  const box = document.getElementById('cartBody');
  if(!box) return;
  if(!App.cart.length){
    box.innerHTML = `<p style="color:var(--mut);padding:1rem 0">Your basket is empty.</p><a class="btn gold" href="shop.html">Browse Collection</a>`;
    return;
  }
  const {sub, disc, ship, total} = cartTotals();
  box.innerHTML = `
    <div style="display:grid;gap:.65rem;max-height:220px;overflow-y:auto;padding-right:.25rem">
      ${App.cart.map(i => `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--bdr);padding-bottom:.5rem;font-size:.85rem">
          <div>
            <strong>${i.title}</strong>
            <div style="font-size:.76rem;color:var(--mut)">Size: ${i.size} · £${i.price.toFixed(2)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:.35rem">
            <button class="btn out" style="padding:.15rem .45rem" onclick="changeQty('${i.key}',-1)">-</button>
            <span>${i.qty}</span>
            <button class="btn out" style="padding:.15rem .45rem" onclick="changeQty('${i.key}',1)">+</button>
          </div>
        </div>`).join('')}
    </div>

    <div style="margin-top:.75rem;display:flex;gap:.4rem">
      <input id="promoIn" placeholder="Promo / Church code (e.g. WELCOME10)" value="${App.promo?App.promo.code:''}" style="flex:1;padding:.45rem .6rem;border:1px solid var(--bdr);border-radius:6px;font-size:.82rem">
      ${App.promo
        ? `<button class="btn out" style="padding:.4rem .65rem;font-size:.78rem" onclick="clearPromo()">Remove</button>`
        : `<button class="btn out" style="padding:.4rem .65rem;font-size:.78rem" onclick="applyPromo()">Apply</button>`}
    </div>

    <div style="margin-top:.75rem;font-size:.85rem;background:var(--sand);padding:.7rem;border-radius:8px;display:grid;gap:.25rem">
      <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>£${sub.toFixed(2)}</span></div>
      ${disc > 0 ? `<div style="display:flex;justify-content:space-between;color:#1b6b3a"><span>Discount (${App.promo.code})</span><span>-£${disc.toFixed(2)}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between"><span>UK Delivery (Free £60+)</span><span>${ship===0?'FREE':'£'+ship.toFixed(2)}</span></div>
      <div style="display:flex;justify-content:space-between;font-weight:700;font-size:.96rem;border-top:1px solid var(--bdr);padding-top:.35rem;margin-top:.2rem"><span>Total</span><span>£${total.toFixed(2)}</span></div>
    </div>

    <div style="margin-top:.75rem;display:grid;gap:.45rem">
      <input id="coName" placeholder="Full Name" value="${App.user?.user_metadata?.full_name||''}" style="padding:.48rem .65rem;border:1px solid var(--bdr);border-radius:6px;font-size:.84rem">
      <input id="coEmail" type="email" placeholder="Email for Order Confirmation" value="${App.user?.email||''}" style="padding:.48rem .65rem;border:1px solid var(--bdr);border-radius:6px;font-size:.84rem">
      <input id="coAddr" placeholder="UK Delivery Address & Postcode" style="padding:.48rem .65rem;border:1px solid var(--bdr);border-radius:6px;font-size:.84rem">
      <textarea id="coGift" rows="2" placeholder="Optional Free Gift Note (printed on card inside parcel)" style="padding:.48rem .65rem;border:1px solid var(--bdr);border-radius:6px;font-size:.82rem"></textarea>
      <button class="btn gold" id="coBtn" style="width:100%" onclick="placeOrder()">Complete Order (£${total.toFixed(2)})</button>
    </div>`;
}

async function placeOrder(){
  const customer_name = document.getElementById('coName').value.trim();
  const customer_email = document.getElementById('coEmail').value.trim();
  const shipping_address = document.getElementById('coAddr').value.trim();
  const gift_note = document.getElementById('coGift').value.trim();
  if(!customer_name || !customer_email || !shipping_address){
    return toast('Please fill in your name, email, and UK address');
  }
  const {disc, total} = cartTotals();
  const order_number = 'DEV-' + Math.floor(100000 + Math.random()*900000);
  const btn = document.getElementById('coBtn');
  btn.disabled = true; btn.textContent = 'Processing...';

  const payload = {
    order_number,
    customer_name,
    customer_email,
    shipping_address,
    items: App.cart,
    total,
    status: 'Order Placed',
    discount_code: App.promo ? App.promo.code : null,
    discount_amount: disc,
    gift_note: gift_note || null,
    payment_status: window.STRIPE_ENABLED ? 'Awaiting Stripe' : 'Order Recorded'
  };

  if(App.sb){
    const {error} = await App.sb.from('orders').insert([payload]);
    if(error){ btn.disabled = false; btn.textContent = 'Complete Order'; return toast('Order error: ' + error.message); }

    // If Stripe Edge Function is enabled in config.js, redirect to Stripe Checkout (Cards, Apple Pay, Google Pay)
    if(window.STRIPE_ENABLED){
      const {data, error:fnErr} = await App.sb.functions.invoke('create-checkout', {
        body: { order_number, customer_email, items: App.cart, discount_percent: App.promo?.percent_off || 0 }
      });
      if(!fnErr && data?.url){
        App.cart = []; App.promo = null; localStorage.removeItem('dev_promo'); saveCart();
        window.location.href = data.url;
        return;
      }
    }
  }

  App.cart = []; App.promo = null; localStorage.removeItem('dev_promo'); saveCart();
  toggleCart(false);
  toast(`Order ${order_number} placed!`);
  setTimeout(() => { window.location.href = `track.html?order=${encodeURIComponent(order_number)}&email=${encodeURIComponent(customer_email)}`; }, 900);
}

async function joinNewsletter(){
  const el = document.getElementById('nlEmail');
  const email = (el ? el.value : '').trim();
  if(!email || !email.includes('@')) return toast('Please enter a valid email address');
  if(App.sb){
    await App.sb.from('subscribers').insert([{email}]);
  }
  if(el) el.value = '';
  document.getElementById('nlMsg').innerHTML = `Welcome! Use code <strong>WELCOME10</strong> at checkout for 10% off your first order.`;
}

function renderShell(active){
  const links = [
    ['home','index.html','Home'],['shop','shop.html','Shop'],['track','track.html','Track Order'],
    ['reviews','reviews.html','Reviews'],['about','about.html','About'],['contact','contact.html','Contact'],
    ['account','account.html', App.user ? 'My Account' : 'Sign In']
  ];
  if(App.isAdmin) links.push(['admin','admin.html','Admin']);

  const h = document.getElementById('siteHeader');
  if(h) h.innerHTML = `
    <div style="background:#162326;color:#ebd09e;text-align:center;padding:.4rem .8rem;font-size:.76rem;letter-spacing:.06em">
      FREE UK DELIVERY OVER £60 · 10% OFF FIRST ORDER WITH CODE <strong>WELCOME10</strong>
    </div>
    <header style="background:#fff;border-bottom:1px solid var(--bdr);position:sticky;top:0;z-index:100">
      <div style="max-width:1160px;margin:0 auto;padding:.85rem 1.2rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.8rem">
        <a href="index.html" style="text-decoration:none;color:var(--ink);font-family:Georgia,serif;font-size:1.3rem;font-weight:700;letter-spacing:.06em">DEVOTION</a>
        <nav style="display:flex;gap:1rem;flex-wrap:wrap;align-items:center">
          ${links.map(([k,u,lbl]) => `<a href="${u}" style="text-decoration:none;font-size:.86rem;font-weight:${active===k?'700':'500'};color:${active===k?'var(--gold)':'var(--ink)'}">${lbl}</a>`).join('')}
          <button class="btn gold" style="padding:.4rem .8rem;font-size:.82rem" onclick="toggleCart(true)">Basket (<span id="cartCount">0</span>)</button>
        </nav>
      </div>
    </header>
    <div id="cartDrawer" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:999;justify-content:flex-end">
      <div style="background:#fff;width:100%;max-width:420px;height:100%;padding:1.25rem;overflow-y:auto;display:flex;flex-direction:column">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--bdr);padding-bottom:.7rem;margin-bottom:.75rem">
          <h3 style="font-family:Georgia,serif">Your Basket</h3>
          <button class="btn out" style="padding:.25rem .6rem" onclick="toggleCart(false)">Close ✕</button>
        </div>
        <div id="cartBody"></div>
      </div>
    </div>`;

  const f = document.getElementById('siteFooter');
  if(f) f.innerHTML = `
    <footer style="background:#162326;color:#d9dede;margin-top:3rem;padding:2.4rem 1.2rem">
      <div style="max-width:1160px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1.6rem">
        <div>
          <div style="font-family:Georgia,serif;color:#fff;font-size:1.2rem;margin-bottom:.4rem">DEVOTION CHRISTIAN CLOTHING</div>
          <p style="font-size:.84rem;opacity:.82">Heavyweight ethical Christian streetwear &amp; lifestyle pieces, printed to order in the UK.</p>
        </div>
        <div>
          <div style="color:#ebd09e;font-weight:700;font-size:.82rem;letter-spacing:.1em;margin-bottom:.5rem">QUICK LINKS</div>
          <div style="display:grid;gap:.3rem;font-size:.84rem">
            <a href="shop.html" style="color:#d9dede;text-decoration:none">Shop Collection</a>
            <a href="track.html" style="color:#d9dede;text-decoration:none">Track My Order</a>
            <a href="reviews.html" style="color:#d9dede;text-decoration:none">Customer Reviews</a>
            <a href="contact.html" style="color:#d9dede;text-decoration:none">Church &amp; Youth Bulk Orders</a>
          </div>
        </div>
        <div>
          <div style="color:#ebd09e;font-weight:700;font-size:.82rem;letter-spacing:.1em;margin-bottom:.5rem">JOIN THE COMMUNITY (10% OFF)</div>
          <p style="font-size:.82rem;opacity:.85;margin-bottom:.55rem">Get new Scripture drops first + instant 10% welcome code.</p>
          <div style="display:flex;gap:.4rem">
            <input id="nlEmail" type="email" placeholder="you@example.co.uk" style="flex:1;padding:.48rem .65rem;border-radius:6px;border:none;font-size:.84rem">
            <button class="btn gold" style="padding:.48rem .85rem;font-size:.82rem" onclick="joinNewsletter()">Join</button>
          </div>
          <div id="nlMsg" style="font-size:.8rem;color:#ebd09e;margin-top:.45rem"></div>
        </div>
      </div>
    </footer>`;
  updateCartBadge();
}

async function bootApp(activePage, cb){
  initSupabase();
  if(App.sb){
    const {data:{session}} = await App.sb.auth.getSession();
    App.user = session?.user || null;
    if(App.user?.email){
      const {data} = await App.sb.from('admin_users').select('email').eq('email', App.user.email).maybeSingle();
      App.isAdmin = !!data;
    }
  }
  renderShell(activePage);
  if(cb) await cb();
}
