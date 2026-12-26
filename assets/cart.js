/* Keranjang belanja Rumah Cetak: simpan di perangkat (localStorage),
   checkout lewat WhatsApp dengan rincian pesanan. Harga memakai logika
   katalog yang sama (amt/min/tier) dari catalog.js (window.RCP). */
(function(){
const S=window.SITE,R=window.RC,CP=window.RCP;if(!S||!R||!CP)return;
const B=document.body.dataset.base||"",KEY="rc_cart_v1";
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fm=n=>"Rp "+Math.round(n).toLocaleString("id-ID");
const prod=n=>S.products.find(p=>p.name===n);
const stepOf=p=>CP.isQty(p)?((p.unit==="lembar"||p.unit==="pcs")?25:1):1;
const defQty=p=>CP.isQty(p)?Math.max(p.min||1,p.tf||0):1;
const clampQ=(p,q)=>CP.isQty(p)?Math.min(100000,Math.max(p.min||1,Math.floor(q)||defQty(p))):1;
let items=[];
try{items=(JSON.parse(localStorage.getItem(KEY)||"[]")||[]).filter(x=>x&&prod(x.name)&&prod(x.name).amt>0)
  .map(x=>({name:x.name,qty:clampQ(prod(x.name),x.qty)}))}catch(e){items=[]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}};
const line=p=>{const it=items.find(x=>x.name===p.name);return it?{p,qty:it.qty,u:CP.unitPrice(p,it.qty),sub:CP.unitPrice(p,it.qty)*it.qty}:null};
const lines=()=>items.map(x=>line(prod(x.name))).filter(Boolean);
const total=()=>lines().reduce((a,l)=>a+l.sub,0);
const count=()=>items.length;

function add(name,qty){const p=prod(name);if(!p||!(p.amt>0))return;
  const it=items.find(x=>x.name===name);
  if(it)it.qty=clampQ(p,it.qty+(qty||defQty(p)));else items.push({name,qty:clampQ(p,qty||defQty(p))});
  save();render();toast(p.title||p.name)}
function setQty(name,qty){const p=prod(name),it=items.find(x=>x.name===name);if(!p||!it)return;
  it.qty=clampQ(p,qty);save();render()}
function remove(name){items=items.filter(x=>x.name!==name);save();render()}

const waMsg=()=>{const L=["Halo Rumah Cetak, saya mau pesan:",""];
  lines().forEach((l,i)=>{const nm=l.p.title||l.p.name,u=l.p.unit||"pcs";
    L.push((i+1)+". "+nm+" ("+R.cn(l.p.cat)+")");
    L.push("   "+l.qty.toLocaleString("id-ID")+" "+u+" × "+fm(l.u)+" = "+fm(l.sub))});
  L.push("","Total perkiraan: "+fm(total()));
  L.push("Mohon info ketersediaan, ongkir, dan cara pembayarannya. Terima kasih.");
  return L.join("\n")};

const thumb=p=>p.img?`<img src="${esc(R.U(p.img))}" alt="" loading="lazy">`
  :`<span class="cth">${R.ic(p.cat)}</span>`;
function summaryHTML(inline){
  const ls=lines();
  if(!ls.length)return `<div class="cempty">${R.ic("tag","ic big")}
    <h3>Keranjang masih kosong</h3>
    <p>Pilih layanan atau produk, atur jumlahnya, lalu tambahkan ke keranjang.</p>
    <a class="btn" href="${B}katalog/">Lihat Layanan</a></div>`;
  return `<ul class="clist">${ls.map(l=>{const p=l.p,u=p.unit||"pcs",st=stepOf(p);
    return `<li><div class="cpic">${thumb(p)}</div>
    <div class="cinf"><b>${esc(p.title||p.name)}</b>
    <small>${fm(l.u)} / ${esc(u)}${(p.min||1)>1?" · min. "+p.min+" "+esc(u):""}</small>
    <span class="csub">${fm(l.sub)}</span></div>
    <div class="cctl">${CP.isQty(p)?`<span class="stp3">
      <button type="button" data-cdec="${esc(p.name)}" aria-label="Kurangi ${esc(p.name)}">−</button>
      <input data-cqty="${esc(p.name)}" type="number" inputmode="numeric" min="${p.min||1}" step="${st}" value="${l.qty}" aria-label="Jumlah ${esc(p.name)}">
      <button type="button" data-cinc="${esc(p.name)}" aria-label="Tambah ${esc(p.name)}">+</button></span>`
      :`<span class="cone">1 ${esc(u)}</span>`}
    <button type="button" class="cdel" data-cdel="${esc(p.name)}" aria-label="Hapus ${esc(p.name)} dari keranjang">${R.ic("close")}</button></div></li>`}).join("")}</ul>
  <div class="ctot"><span>Subtotal perkiraan</span><b>${fm(total())}</b></div>
  <p class="cnote">Harga akhir, ongkir, dan ketersediaan dikonfirmasi lewat WhatsApp sebelum produksi.</p>
  <a class="btn wa ccheckout" href="${R.wa(waMsg())}" target="_blank" rel="noopener">${R.ic("chat")}Pesan via WhatsApp</a>
  ${inline?"":`<a class="btn soft ccont" href="${B}katalog/">Lanjut Belanja</a>`}`;
}

/* drawer keranjang (semua halaman) */
document.body.insertAdjacentHTML("beforeend",
 `<div class="covl" id="covl" hidden></div>
  <aside class="cdrawer" id="cdrawer" role="dialog" aria-modal="true" aria-label="Keranjang belanja" hidden>
   <div class="chead"><h2>Keranjang <span class="cbadge" data-cart-count></span></h2>
   <button type="button" class="cclose" id="cclose" aria-label="Tutup keranjang">${R.ic("close")}</button></div>
   <div class="cbody" id="cbody"></div></aside>
  <div class="ctoast" id="ctoast" role="status" aria-live="polite" hidden></div>`);
const drawer=document.getElementById("cdrawer"),ovl=document.getElementById("covl");
let lastFocus=null;
function open(){lastFocus=document.activeElement;drawer.hidden=false;ovl.hidden=false;
  document.body.classList.add("clock");document.getElementById("cclose").focus()}
function close(){drawer.hidden=true;ovl.hidden=true;document.body.classList.remove("clock");
  if(lastFocus&&lastFocus.focus)lastFocus.focus()}
document.getElementById("cclose").onclick=close;ovl.onclick=close;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!drawer.hidden)close()});
let toastT=null;
function toast(nm){const t=document.getElementById("ctoast");
  t.innerHTML=`${R.ic("check")} ${esc(nm)} masuk keranjang <button type="button" id="ctoast-open">Lihat</button>`;
  t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,3500);
  const b=document.getElementById("ctoast-open");if(b)b.onclick=()=>{t.hidden=true;open()}}

function render(){
  document.querySelectorAll("[data-cart-count]").forEach(el=>{
    el.textContent=count()||"";el.hidden=!count()});
  document.getElementById("cbody").innerHTML=summaryHTML(false);
  const panel=document.getElementById("cartpanel-body");
  if(panel)panel.innerHTML=summaryHTML(true);
  const saved=window.RCOrders?window.RCOrders.count():0;
  document.querySelectorAll("[data-orders-count]").forEach(el=>{
    el.textContent=saved||"";el.hidden=!saved});
}
document.addEventListener("click",e=>{
  const openBtn=e.target.closest("[data-cart-open]");
  if(openBtn){e.preventDefault();open();return}
  const addBtn=e.target.closest("[data-add]");
  if(addBtn){const card=addBtn.closest("[data-p]"),inp=card&&card.querySelector("[data-qty]");
    add(addBtn.dataset.add,inp?+inp.value:undefined);return}
  const inc=e.target.closest("[data-inc]"),dec=e.target.closest("[data-dec]");
  if(inc||dec){const btn=inc||dec,card=btn.closest("[data-p]"),inp=card&&card.querySelector("[data-qty]");
    if(inp){const p=prod(inp.dataset.qty);if(p){inp.value=clampQ(p,(+inp.value||defQty(p))+(inc?stepOf(p):-stepOf(p)));
      inp.dispatchEvent(new Event("input",{bubbles:true}))}}return}
  const ci=e.target.closest("[data-cinc]"),cd=e.target.closest("[data-cdec]"),del=e.target.closest("[data-cdel]");
  if(ci||cd){const nm=(ci||cd).dataset.cinc||(ci||cd).dataset.cdec,p=prod(nm),it=items.find(x=>x.name===nm);
    if(p&&it)setQty(nm,it.qty+(ci?stepOf(p):-stepOf(p)));return}
  if(del){remove(del.dataset.cdel);return}
});
document.addEventListener("change",e=>{
  const inp=e.target.closest&&e.target.closest("[data-cqty]");
  if(inp)setQty(inp.dataset.cqty,+inp.value);
  const q=e.target.closest&&e.target.closest("[data-qty]");
  if(q){const p=prod(q.dataset.qty);if(p)q.value=clampQ(p,+q.value)}
});
window.RCCart={add,setQty,remove,open,close,render,count,total,items:()=>items.slice(),defQty,stepOf};
render();
})();
