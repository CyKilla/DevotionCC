const FALLBACK_PRODUCTS = [
  {id:101,title:'"Walk By Faith" Essential Hoodie',category:'HOODIES',price:48,graphic_text:'WALK BY FAITH',verse:'2 Corinthians 5:7',bg_color:'#17263c',description:'450gsm heavyweight cotton fleece hoodie.',featured:true},
  {id:102,title:'"Grace Upon Grace" Hoodie',category:'HOODIES',price:50,graphic_text:'GRACE UPON GRACE',verse:'John 1:16',bg_color:'#7d2432',description:'Relaxed drop-shoulder Christian streetwear hoodie.',featured:true},
  {id:103,title:'"Be Still" Crewneck Sweatshirt',category:'SWEATSHIRTS',price:42,graphic_text:'BE STILL & KNOW',verse:'Psalm 46:10',bg_color:'#215a63',description:'Soft brushed organic cotton sweatshirt.',featured:true},
  {id:104,title:'"Steadfast" Heavyweight Tee',category:'T-SHIRTS',price:26,graphic_text:'STEADFAST',verse:'1 Corinthians 15:58',bg_color:'#2c3539',description:'240gsm boxy-fit organic cotton tee.',featured:true},
  {id:105,title:'"Daily Bread" Ceramic Mug',category:'HOMEWARE',price:15,graphic_text:'DAILY BREAD',verse:'Matthew 6:11',bg_color:'#8c6239',description:'12oz speckled stoneware mug.',featured:false},
  {id:106,title:'"Selah" Linen Prayer Journal',category:'STATIONERY',price:18,graphic_text:'SELAH JOURNAL',verse:'Psalm 119:105',bg_color:'#4a5d4e',description:'Hardcover 160-page lined devotional notebook.',featured:false}
];

window.App = {
  sb: null,
  user: null,
  isAdmin: false,
  products: [...FALLBACK_PRODUCTS],
  bag: JSON.parse(localStorage.getItem('dev_bag') || '[]')
};

function toast(t){
  const el = document.getElementById('toast');
  if(!el) return;
  el.textContent = t; el.style.display = 'block';
  setTimeout(()=> el.style.display = 'none', 2800);
}

function renderShell(activePage){
  const navPages = [
    ['index.html','Home','home'],
    ['shop.html','Shop','shop'],
    ['reviews.html','Reviews','reviews'],
    ['about.html','About Us','about'],
    ['contact.html','Contact','contact'],
    ['track.html','Track Order','track'],
    ['account.html','Account','account']
  ];
  const linksHTML = navPages.map(([href,label,id]) =>
    `<a class="nlink ${activePage===id?'active':''}" id="nav-${id}" href="${href}">${label}</a>`
  ).join('');

  document.getElementById('siteHeader').innerHTML = `
    <div class="bar">FREE UK DELIVERY OVER £60 · PRINTED ETHICALLY TO ORDER</div>
    <header>
      <nav class="nav">
        <a class="brand" href="index.html">
          <svg width="42" height="42" viewBox="0 0 80 80" fill="none">
            <path d="M24 14H44C60 14 69 25 69 41C69 57 59 68 43 68H35V34" stroke="#17263c" stroke-width="5" stroke-linecap="round"/>
            <path d="M31 20H37V30H46V36H37V51H31V36H22V30H31Z" fill="#b88b4a"/>
          </svg>
          <div><div class="word">DEVOTION</div><span class="sub">Christian Clothing</span></div>
        </a>
        <div class="links">
          ${linksHTML}
          <button class="btn" id="bagBtn" onclick="toggleBag(true)">Bag (0)</button>
        </div>
      </nav>
    </header>`;

  document.getElementById('siteFooter').innerHTML = `
    <div class="bg" id="bagBg" onclick="toggleBag(false)"></div>
    <aside class="drw" id="bagDrw">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--bdr);padding-bottom:.7rem">
        <h3>Your Bag</h3>
        <button class="btn out" onclick="toggleBag(false)">Close</button>
      </div>
      <div id="bagItems" style="flex:1;overflow-y:auto;margin:.8rem 0"></div>
      <div style="border-top:1px solid var(--bdr);padding-top:.8rem">
        <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:.8rem">
          <span>Total</span><span id="bagTot">£0.00</span>
        </div>
        <a class="btn gold" style="width:100%" href="checkout.html">Proceed to Checkout</a>
      </div>
    </aside>
    <div class="toast" id="toast"></div>
    <footer>
      <div>&copy; 2026 Devotion Christian Clothing · Faith Worn Boldly</div>
      <div class="flinks">
        <a href="shop.html">Shop</a>
        <a href="reviews.html">Customer Reviews</a>
        <a href="about.html">Our Story</a>
        <a href="contact.html">Contact Us</a>
        <a href="track.html">Track Order</a>
        <a href="admin.html" id="footerAdminLink">Store Owner Admin</a>
      </div>
    </footer>`;
  renderBag();
}

async function bootApp(activePage, onReady){
  renderShell(activePage);
  const cfg = window.DEVOTION_CONFIG || {};
  if(cfg.SB_URL && cfg.SB_KEY && window.supabase){
    App.sb = window.supabase.createClient(cfg.SB_URL.trim(), cfg.SB_KEY.trim());
    const {data: auth} = await App.sb.auth.getSession();
    if(auth?.session?.user){
      App.user = auth.session.user;
      const {data: adm} = await App.sb.from('admin_users').select('email').eq('email', App.user.email.toLowerCase()).maybeSingle();
      App.isAdmin = !!adm;
      const navAcc = document.getElementById('nav-account');
      if(navAcc) navAcc.textContent = App.isAdmin ? 'Account (Owner)' : 'Account';
    }
  }
  if(onReady) await onReady();
}

async function fetchProducts(){
  if(App.sb){
    const {data} = await App.sb.from('products').select('*').order('id');
    if(data && data.length) App.products = data;
  }
  return App.products;
}

function optsFor(cat){
  return (cat==='HOMEWARE'||cat==='STATIONERY') ? ['Standard'] : ['Size S','Size M','Size L','Size XL','Size XXL'];
}

function productCardHTML(p){
  const opts = optsFor(p.category).map(o=>`<option>${o}</option>`).join('');
  const bg = p.image_url
    ? `background-image:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.35)),url('${p.image_url}')`
    : `background:${p.bg_color||'#17263c'}`;
  return `<div class="card">
    <div class="prev" style="${bg}">
      <span class="tag">${p.category}</span>
      <div style="font-family:Georgia,serif;font-weight:700;font-size:1.15rem">${p.graphic_text||p.title}</div>
      <div style="font-size:.7rem;letter-spacing:.12em;margin-top:.3rem">${p.verse||''}</div>
    </div>
    <div class="cbody">
      <div style="font-weight:700">${p.title}</div>
      <div class="cdesc">${p.description||''}</div>
      <select class="sel" id="opt-${p.id}">${opts}</select>
      <div class="cfoot">
        <strong style="font-size:1.02rem">£${Number(p.price).toFixed(2)}</strong>
        <button class="btn" onclick="addToBag(${p.id})">Add to Bag</button>
      </div>
    </div>
  </div>`;
}

function saveBag(){
  localStorage.setItem('dev_bag', JSON.stringify(App.bag));
  renderBag();
}

function addToBag(id){
  const p = App.products.find(x => x.id === id);
  if(!p) return;
  const sel = document.getElementById('opt-'+id);
  const opt = sel ? sel.value : 'Standard';
  const ex = App.bag.find(i => i.id===id && i.opt===opt);
  if(ex) ex.qty++; else App.bag.push({id:p.id, title:p.title, price:Number(p.price), opt, qty:1});
  saveBag();
  toast('Added to your bag!');
}

function changeQty(idx, delta){
  App.bag[idx].qty += delta;
  if(App.bag[idx].qty <= 0) App.bag.splice(idx, 1);
  saveBag();
  if(window.renderCheckoutSummary) window.renderCheckoutSummary();
}

function toggleBag(open){
  document.getElementById('bagBg').classList.toggle('open', open);
  document.getElementById('bagDrw').classList.toggle('open', open);
}

function renderBag(){
  const count = App.bag.reduce((s,i)=>s+i.qty, 0);
  const total = App.bag.reduce((s,i)=>s+i.price*i.qty, 0);
  const btn = document.getElementById('bagBtn');
  if(btn) btn.textContent = `Bag (${count})`;
  const totEl = document.getElementById('bagTot');
  if(totEl) totEl.textContent = `£${total.toFixed(2)}`;
  const box = document.getElementById('bagItems');
  if(!box) return;
  if(!App.bag.length){
    box.innerHTML = `<p style="color:var(--mut);font-size:.86rem">Your bag is empty.</p>`;
    return;
  }
  box.innerHTML = App.bag.map((i,idx)=>`
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--bdr);padding:.55rem 0;font-size:.84rem">
      <div><strong>${i.title}</strong><div style="color:var(--mut)">${i.opt} · £${i.price.toFixed(2)}</div></div>
      <div style="display:flex;align-items:center;gap:.35rem">
        <button class="btn out" style="padding:.2rem .55rem" onclick="changeQty(${idx},-1)">-</button>
        <span>${i.qty}</span>
        <button class="btn out" style="padding:.2rem .55rem" onclick="changeQty(${idx},1)">+</button>
      </div>
    </div>`).join('');
}
