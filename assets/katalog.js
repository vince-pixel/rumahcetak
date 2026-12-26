/* Halaman Katalog ala aplikasi: sidebar, pencarian, pill kategori,
   urutan harga/nama, grid produk + panel ringkasan keranjang. */
(function(){
const S=window.SITE,R=window.RC,CP=window.RCP;if(!S||!R)return;
const $=s=>document.querySelector(s),grid=$("#kgrid");if(!grid)return;
const B=document.body.dataset.base||"";
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const params=new URLSearchParams(location.search);
let kat=params.get("kat")||"all",q=(params.get("q")||"").trim(),sort=params.get("urut")||"rekomendasi";
if(kat!=="all"&&!S.cats.some(c=>c.id===kat))kat="all";
const search=$("#ksearch"),sortSel=$("#ksort"),pills=$("#kpills"),countEl=$("#kcount");
if(search)search.value=q;if(sortSel)sortSel.value=sort;

const pillList=[{id:"all",name:"Semua"}].concat(S.cats.map(c=>({id:c.id,name:c.name})));
function drawPills(){pills.innerHTML=pillList.map(c=>
  `<button type="button" data-kat="${esc(c.id)}" aria-pressed="${kat===c.id}">${esc(c.name)}</button>`).join("")}
function syncUrl(){const u=new URL(location.href);
  kat==="all"?u.searchParams.delete("kat"):u.searchParams.set("kat",kat);
  q?u.searchParams.set("q",q):u.searchParams.delete("q");
  sort==="rekomendasi"?u.searchParams.delete("urut"):u.searchParams.set("urut",sort);
  history.replaceState(null,"",u)}
function draw(){
  let l=S.products.filter(p=>(kat==="all"||p.cat===kat)&&
    (!q||((p.title||"")+" "+p.name+" "+R.cn(p.cat)+" "+(p.desc||"")).toLowerCase().includes(q.toLowerCase())));
  if(sort==="harga-rendah")l=[...l].sort((a,b)=>(a.amt||1e12)-(b.amt||1e12));
  else if(sort==="harga-tinggi")l=[...l].sort((a,b)=>(b.amt||0)-(a.amt||0));
  else if(sort==="nama")l=[...l].sort((a,b)=>(a.title||a.name).localeCompare(b.title||b.name,"id"));
  grid.innerHTML=l.length?l.map(R.card).join(""):
   `<div class="empty">${R.ic("paper","ic big")}<h3>Tidak ada produk yang cocok</h3>
    <p>Coba kata kunci atau kategori lain, atau tanya langsung lewat WhatsApp.</p>
    <button type="button" class="btn soft" id="kreset">Reset pencarian</button></div>`;
  if(countEl)countEl.textContent=l.length+" produk"+(kat==="all"?"":" · "+R.cn(kat))+(q?" · “"+q+"”":"");
  drawPills();syncUrl();R.refill&&R.refill();
  const rs=$("#kreset");if(rs)rs.onclick=()=>{kat="all";q="";sort="rekomendasi";
    if(search)search.value="";if(sortSel)sortSel.value=sort;draw()};
}
pills.onclick=e=>{const b=e.target.closest("[data-kat]");if(b){kat=b.dataset.kat;draw()}};
let t=null;
if(search)search.addEventListener("input",()=>{clearTimeout(t);
  t=setTimeout(()=>{q=search.value.trim();draw()},160)});
if(sortSel)sortSel.onchange=()=>{sort=sortSel.value;draw()};
/* sidebar: tandai aktif + badge pesanan tersimpan */
document.querySelectorAll(".kside a[href]").forEach(a=>{
  const u=new URL(a.href,location.href);
  if(u.pathname.replace(/index\.html$/,"")===location.pathname.replace(/index\.html$/,"")&&!u.hash){
    a.classList.add("on");a.setAttribute("aria-current","page")}});
draw();
if(window.RCCart)window.RCCart.render();
})();
