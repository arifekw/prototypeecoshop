
// ===========================
// Demo Ecoshop Script
// ===========================
const PRODUCTS = [
  {id:'mkp-1',category:'Produk Inovatif',title:'Minyak Kayu Putih 100ml',price:45000,desc:'Minyak kayu putih hasil penyulingan lokal.'},
  {id:'hidro-1',category:'Produk Inovatif',title:'Selada Hidroponik 200g',price:15000,desc:'Hasil hidroponik segar, panen pagi.'},
  {id:'elminor-1',category:'Produk Inovatif',title:'Pupuk Elminor 500g',price:35000,desc:'Pupuk organik dari kotoran rusa, diproses aman.'}
];

const FNB = [
  {id:'coffee-1',category:'F&B',title:'Kopi Kayu Putih (Hot)',price:25000,desc:'Signature coffee dengan infusi kayu putih.'},
  {id:'tea-1',category:'F&B',title:'Teh Teratai (Herbal)',price:18000,desc:'Teh dari biji/daun teratai taman refleksi.'}
];

const PROGRAMS = [
  {id:'kids-1',title:'Petualang Cilik Rawa',duration:3,price:65000,tagline:'Paket edukasi untuk anak (kompos, herpetofauna, perahu)'},
  {id:'adult-1',title:'Ecolearn Explorer',duration:4,price:125000,tagline:'Workshop energi terbarukan, hidroponik, birdwatching'}
];

// Capacity baseline (from DDK conservative recommendation)
let DAILY_CAPACITY = 373; // default recommended
// Bookings stored by date: { '2025-08-15': {booked: 12} }
let bookings = JSON.parse(localStorage.getItem('keha_bookings')||'{}');
let cart = JSON.parse(localStorage.getItem('keha_cart')||'[]');

// Utilities
const qs = s => document.querySelector(s);
const qsa = s => document.querySelectorAll(s);

// Initialize UI
function init(){
  renderProducts();
  renderFnb();
  renderPrograms();
  updateCartUI();
  bindNav();
  bindHeroButtons();
  bindCartModal();
  bindBookingModal();
  updateCapacityBox();
}

function renderProducts(){
  const list = qs('#product-list');
  list.innerHTML='';
  PRODUCTS.forEach(p=>{
    const el = document.createElement('article');
    el.className='card';
    el.innerHTML = `<h4>${p.title}</h4><div class="meta">${p.desc}</div><p><strong>Rp ${p.price.toLocaleString()}</strong></p><div style="display:flex;gap:.5rem"><button class="btn" data-add="${p.id}">Tambah</button><button class="btn" data-view="${p.id}">Detail</button></div>`;
    list.appendChild(el);
  });
  list.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',e=>{
    const id = e.target.dataset.add; addToCart(id);
  }));
}

function renderFnb(){
  const list = qs('#fnb-list');
  list.innerHTML='';
  FNB.forEach(p=>{
    const el = document.createElement('article');
    el.className='card';
    el.innerHTML = `<h4>${p.title}</h4><div class="meta">${p.desc}</div><p><strong>Rp ${p.price.toLocaleString()}</strong></p><div style="display:flex;gap:.5rem"><button class="btn" data-add="${p.id}">Tambah</button></div>`;
    list.appendChild(el);
  });
  list.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',e=>{
    const id = e.target.dataset.add; addToCart(id);
  }));

}

function renderPrograms(){
  const list = qs('#program-list');
  list.innerHTML='';
  PROGRAMS.forEach(p=>{
    const el = document.createElement('article');
    el.className='card';
    el.innerHTML = `<h4>${p.title}</h4><div class="meta">${p.tagline}</div><p><strong>Rp ${p.price.toLocaleString()}</strong> • ${p.duration} jam</p><div style="display:flex;gap:.5rem"><button class="btn" data-book="${p.id}">Pesan Paket</button></div>`;
    list.appendChild(el);
  });
  list.querySelectorAll('[data-book]').forEach(b=>b.addEventListener('click',e=>{
    const id = e.target.dataset.book; openBookingModal(id);
  }));
}

function bindNav(){
  qs('#nav-products').addEventListener('click',()=>showPanel('products'));
  qs('#nav-programs').addEventListener('click',()=>showPanel('programs'));
  qs('#nav-fnb').addEventListener('click',()=>showPanel('fnb'));
  qs('#shop-now').addEventListener('click',()=>showPanel('products'));
  qs('#book-now').addEventListener('click',()=>openBookingModal());
  qs('#view-cart').addEventListener('click',()=>openCart());
}

function showPanel(id){
  qsa('.panel').forEach(p=>p.classList.add('hidden'));
  qs('#'+id).classList.remove('hidden');
  window.scrollTo({top:0,behavior:'smooth'});
}

function addToCart(itemId){
  const all = [...PRODUCTS, ...FNB];
  const item = all.find(x=>x.id===itemId);
  if(!item) return;
  const existing = cart.find(c=>c.id===item.id);
  if(existing) existing.qty += 1; else cart.push({...item, qty:1});
  localStorage.setItem('keha_cart', JSON.stringify(cart));
  updateCartUI();
  alert('Ditambahkan ke keranjang: '+item.title);
}

function updateCartUI(){
  qs('#cart-count').textContent = cart.reduce((s,i)=>s+i.qty,0);
  // update cart modal items
  const wrap = qs('#cart-items');
  if(!wrap) return;
  wrap.innerHTML='';
  if(cart.length===0) wrap.innerHTML='<p class="muted">Keranjang kosong.</p>';
  cart.forEach(i=>{
    const el = document.createElement('div');
    el.className='card';
    el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><div><strong>${i.title}</strong><div class="meta">Rp ${i.price.toLocaleString()} x ${i.qty}</div></div><div><button class="btn" data-id="${i.id}" data-act="minus">-</button><button class="btn" data-id="${i.id}" data-act="plus">+</button></div></div>`;
    wrap.appendChild(el);
  });
  qs('#cart-summary').textContent = 'Total: Rp '+cart.reduce((s,i)=>s+i.price*i.qty,0).toLocaleString();
  wrap.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click',e=>{
    const id = e.target.dataset.id; const act = e.target.dataset.act;
    const item = cart.find(x=>x.id===id);
    if(!item) return;
    if(act==='plus') item.qty++;
    else item.qty = Math.max(0,item.qty-1);
    if(item.qty===0) cart = cart.filter(x=>x.id!==id);
    localStorage.setItem('keha_cart', JSON.stringify(cart));
    updateCartUI();
  }));
}

function bindHeroButtons(){
  qs('#shop-now').addEventListener('click',()=>showPanel('products'));
  qs('#book-now').addEventListener('click',()=>openBookingModal());
}

function bindCartModal(){
  qs('#close-cart').addEventListener('click',closeCart);
  qs('#checkout').addEventListener('click',()=>{
    if(cart.length===0){alert('Keranjang kosong.');return;}
    const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
    alert('Checkout demo. Total: Rp '+total.toLocaleString()+'. (Demo app tidak memproses pembayaran)');
    cart = [];
    localStorage.setItem('keha_cart', JSON.stringify(cart));
    updateCartUI();
    closeCart();
  });
}

function openCart(){
  qs('#cart-modal').setAttribute('aria-hidden','false');
}
function closeCart(){
  qs('#cart-modal').setAttribute('aria-hidden','true');
}

function bindBookingModal(){
  qs('#close-booking').addEventListener('click',closeBooking);
  const form = qs('#booking-form');
  const sel = qs('#program-select');
  PROGRAMS.forEach(p=>{
    const opt = document.createElement('option'); opt.value=p.id; opt.textContent=p.title + ' — Rp '+p.price.toLocaleString(); sel.appendChild(opt);
  });
  form.addEventListener('submit',handleBookingSubmit);
  qs('#visit-date').addEventListener('change',updateBookingAvailability);
  qs('#visitor-count').addEventListener('input',updateBookingAvailability);
}

function openBookingModal(programId=null){
  qs('#booking-modal').setAttribute('aria-hidden','false');
  if(programId) qs('#program-select').value = programId;
  updateBookingAvailability();
}
function closeBooking(){ qs('#booking-modal').setAttribute('aria-hidden','true'); }

function updateCapacityBox(){
  qs('#capacity-value').textContent = DAILY_CAPACITY;
}

function updateBookingAvailability(){
  const date = qs('#visit-date').value || new Date().toISOString().slice(0,10);
  const count = Number(qs('#visitor-count').value || 1);
  const booked = (bookings[date] && bookings[date].booked) ? bookings[date].booked : 0;
  const left = Math.max(0, DAILY_CAPACITY - booked);
  qs('#booking-availability').innerHTML = `<strong>Terisi hari ini:</strong> ${booked} orang • <strong>Sisa kuota:</strong> ${left} orang`;
  if(count>left){
    qs('#booking-availability').innerHTML += '<div style="color:#a00;font-weight:700;margin-top:.5rem">Permintaan melebihi sisa kuota. Kurangi jumlah atau pilih tanggal lain.</div>';
  }
}

function handleBookingSubmit(e){
  e.preventDefault();
  const date = qs('#visit-date').value || new Date().toISOString().slice(0,10);
  const visitors = Number(qs('#visitor-count').value);
  const name = qs('#contact-name').value.trim();
  const phone = qs('#contact-phone').value.trim();
  const programId = qs('#program-select').value;
  const booked = (bookings[date] && bookings[date].booked) ? bookings[date].booked : 0;
  const left = Math.max(0, DAILY_CAPACITY - booked);
  if(visitors>left){ qs('#booking-result').textContent='Gagal: kuota tidak mencukupi.'; return; }
  // store booking
  bookings[date] = bookings[date] || { booked:0, items:[] };
  bookings[date].booked += visitors;
  bookings[date].items.push({ programId, visitors, name, phone, ts: new Date().toISOString() });
  localStorage.setItem('keha_bookings', JSON.stringify(bookings));
  qs('#booking-result').textContent = `Booking sukses untuk ${visitors} orang pada ${date}. Terima kasih, ${name}!`;
  // reset form
  qs('#booking-form').reset();
  updateBookingAvailability();
}

init();
