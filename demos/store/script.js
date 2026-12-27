"use strict";
document.documentElement.classList.add("js");
const products = [
 {id:"amber", name:"Ambre Sol", category:"oriental", badge:"БЕСТСЕЛЛЕР", notes:"Амбра · ваниль · шафран", price:690, desc:"Солнечная амбра встречается с мягкой ванилью и пряным шафраном. Тепло золотого часа в каждом вымышленном аккорде."},
 {id:"rose", name:"Rose de Soie", category:"floral", badge:"", notes:"Роза · ирис · белый мускус", price:540, desc:"Нежные лепестки розы и пудровые оттенки ириса, заключённые в невесомый мускусный шлейф."},
 {id:"noir", name:"Nuit Noire", category:"oriental", badge:"ÉDITION NOIRE", notes:"Уд · кожа · пачули", price:790, desc:"Глубокая, дымная композиция для вечера: тёмное дерево, мягкая кожа и бархатистый аккорд пачули."},
 {id:"silk", name:"Peau de Soie", category:"fresh", badge:"", notes:"Бергамот · фрезия · мускус", price:570, desc:"Прозрачный цитрус и воздушная фрезия на деликатной мускусной основе. Утренний свет на прохладном шёлке."},
 {id:"santal", name:"Santal Intime", category:"woody", badge:"", notes:"Сандал · кедр · кардамон", price:720, desc:"Сливочный сандал, теплый кедр и пряность кардамона образуют интимный древесный шлейф."},
 {id:"bloom", name:"Fleur Lumière", category:"floral", badge:"НОВИНКА", notes:"Пион · нероли · груша", price:590, desc:"Искристая груша, нежный пион и цветы нероли — лёгкая композиция, напоминающая о начале весны."},
 {id:"vert", name:"Vert Sauvage", category:"woody", badge:"НОВИНКА", notes:"Кедр · можжевельник · ветивер", price:740, desc:"Глубокая свежесть хвойного леса: кедр и ветивер, оттенённые прохладным можжевельником."},
 {id:"azur", name:"Azur Clair", category:"fresh", badge:"НОВИНКА", notes:"Лимон · морской аккорд · мята", price:620, desc:"Светлая композиция с искристым лимоном, морской свежестью и лёгким мятным акцентом."},
 {id:"rouge", name:"Rouge Velours", category:"floral", badge:"ÉDITION ROUGE", notes:"Апельсиновый цвет · жасмин · амбра", price:760, desc:"Бархатный аромат с цветком апельсина, жасмином и тёплой золотистой амброй."},
 {id:"blanc", name:"Vanille Blanche", category:"oriental", badge:"НОВИНКА", notes:"Ваниль · кашмир · белый мускус", price:680, desc:"Нежная ваниль и сливочные кашмировые ноты создают мягкое тепло и чистый мускусный шлейф."}
];
const get = id => document.getElementById(id);
const icon = name => '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-'+name+'"></use></svg>';
let processing = false;
const money = value => new Intl.NumberFormat("ru-RU").format(value)+" с.";
const storageKey = "aura-demo-cart-v1";
let cart = {};
try {
  const raw = JSON.parse(localStorage.getItem(storageKey) || "{}");
  if(raw && typeof raw === "object") for(const product of products){
    const n = raw[product.id];
    if(Number.isInteger(n) && n > 0) cart[product.id]=Math.min(n,99);
  }
} catch {}
function saveCart(){try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch{}}
let observer;
if("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches){
  observer = new IntersectionObserver(entries => entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}
  }),{threshold:.07});
}
function reveal(){document.querySelectorAll(".reveal:not(.visible)").forEach(el=>observer?observer.observe(el):el.classList.add("visible"));}
function renderProducts(category="all"){
  const selection = products.filter(p=>category==="all" || p.category===category);
  get("products").innerHTML = selection.map((p,index)=>`<article class="product reveal" style="transition-delay:${Math.min(index%3,2)*75}ms">
    <button class="product-photo" type="button" data-details="${p.id}" aria-label="Подробнее: ${p.name}">
       <img src="assets/${p.id}.jpg" alt="Иллюстрация аромата ${p.name}" loading="lazy">${p.badge?`<span class="product-badge">${p.badge}</span>`:""}
    </button>
    <div class="product-body"><div class="product-top"><button class="product-name" type="button" data-details="${p.id}">${p.name}</button><span class="price">${money(p.price)}</span></div>
      <p class="product-notes">${p.notes}</p><div class="product-bottom"><span class="product-size">EAU DE PARFUM · 50 ML</span><button class="add" type="button" data-add="${p.id}" aria-label="Добавить ${p.name} в корзину">В корзину <span aria-hidden="true">+</span></button></div>
    </div>
  </article>`).join("");
  get("resultCount").textContent=String(selection.length).padStart(2,"0")+" "+(selection.length===1?"АРОМАТ":selection.length<5?"АРОМАТА":"АРОМАТОВ");
  syncAddButtons();
  reveal();
}
function syncAddButtons(){
  document.querySelectorAll("button[data-add]").forEach(b=>{
    const p=products.find(item=>item.id===b.dataset.add);
    if(!p)return;
    const added=Boolean(cart[p.id]);
    b.classList.toggle("is-added",added);
    b.setAttribute("aria-label",added?p.name+" — в корзине, открыть корзину":"Добавить "+p.name+" в корзину");
    b.innerHTML=added?'В корзине '+icon("check"):'В корзину '+icon("plus");
  });
}
function renderCart(){
  const items=products.filter(p=>cart[p.id]);
  const quantity=items.reduce((n,p)=>n+cart[p.id],0);
  get("cartCount").textContent=quantity;get("mobileCartCount").textContent=quantity;
  get("subtotal").textContent=money(items.reduce((sum,p)=>sum+p.price*cart[p.id],0));
  get("checkout").disabled=processing||items.length===0;
  get("cartItems").innerHTML=items.length?items.map(p=>`<article class="cart-item"><img src="assets/${p.id}.jpg" alt="Иллюстрация аромата ${p.name}"><div><h3>${p.name}</h3><div class="cart-line"><span>${money(p.price*cart[p.id])}</span><div class="qty"><button data-qty="${p.id}" data-delta="-1" aria-label="Уменьшить количество" ${processing?"disabled":""}>${icon("minus")}</button><span>${cart[p.id]}</span><button data-qty="${p.id}" data-delta="1" aria-label="Увеличить количество" ${processing||cart[p.id]>=99?"disabled":""}>${icon("plus")}</button></div></div><button class="remove" type="button" data-remove="${p.id}" ${processing?"disabled":""}>${icon("trash")} Удалить</button></div></article>`).join(""):`<div class="cart-empty"><div class="cart-empty-icon">${icon("bag")}</div><strong>Корзина пока пуста</strong><p>Найдите аромат, который вам близок.</p><button class="button outline" type="button" data-close="cartDialog">Продолжить покупки ${icon("right")}</button></div>`;
  syncAddButtons();
}
let toastTime;
function announce(msg){
  get("toast").textContent=msg;get("toast").classList.add("show");
  clearTimeout(toastTime);toastTime=setTimeout(()=>get("toast").classList.remove("show"),2200);
}
function update(id,delta){
  if(processing)return;
  const p=products.find(p=>p.id===id);if(!p)return;
  const next=Math.min(99,(cart[id]||0)+delta);
  if(next>0)cart[id]=next;else delete cart[id];
  saveCart();get("checkoutMessage").textContent="";renderCart();
}
function openDetails(id){
  const p=products.find(p=>p.id===id);if(!p)return;
  get("productDetails").innerHTML=`<div class="detail-grid"><img src="assets/${p.id}.jpg" alt="Иллюстрация аромата ${p.name}"><div class="detail-copy"><span class="eyebrow">AURA · EAU DE PARFUM</span><h2 id="detailName">${p.name}</h2><p>${p.desc}</p><div class="eyebrow">НОТЫ АРОМАТА</div><p>${p.notes}</p><p class="detail-price">${money(p.price)} · 50 мл</p><button class="button fill" type="button" data-add="${p.id}">В корзину <span>+</span></button><small>Вымышленный товар, иллюстративная фотография. Демо без реальных покупок.</small></div></div>`;
  syncAddButtons();
  get("productDialog").showModal();
}
get("filters").addEventListener("click",e=>{
  const button=e.target.closest("[data-category]");if(!button)return;
  get("filters").querySelectorAll("button").forEach(b=>{const active=b===button;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});
  renderProducts(button.dataset.category);
});
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.details)openDetails(b.dataset.details);
 if(b.dataset.add){
   if(processing){announce("Демо-оформление выполняется.");return;}
   const p=products.find(p=>p.id===b.dataset.add);
   if(!p)return;
   if(cart[p.id]){
     if(get("productDialog").open)get("productDialog").close();
     openCart();
     return;
   }
   update(p.id,1);
   if(get("productDialog").open){
     get("productDialog").close();openCart();
   }
   else announce(p.name+" добавлен в корзину");
 }
 if(b.dataset.qty)update(b.dataset.qty,Number(b.dataset.delta));
 if(b.dataset.remove)update(b.dataset.remove,-cart[b.dataset.remove]);
 if(b.dataset.close)closeDialog(get(b.dataset.close));
});
function openCart(){renderCart();const d=get("cartDialog");if(!d.open)d.showModal();}
get("openCart").addEventListener("click",openCart);
const checkout=get("checkout");
get("checkout").addEventListener("click",()=>{
 if(processing||!Object.keys(cart).length)return;
 processing=true;
 checkout.classList.add("is-processing");
 checkout.setAttribute("aria-busy","true");
 checkout.innerHTML='<span class="checkout-orbit" aria-hidden="true"><i></i></span><span class="checkout-label">Подготавливаем...</span>';
 get("checkoutMessage").textContent="Идёт демонстрационное оформление.";
 renderCart();
 setTimeout(()=>{
   cart={};saveCart();processing=false;
   checkout.classList.remove("is-processing");
   checkout.removeAttribute("aria-busy");
   checkout.innerHTML='<span class="checkout-label">Демо-оформление</span>'+icon("right");
   renderCart();
   get("checkoutMessage").innerHTML='<span class="success-icon">'+icon("check")+'</span><span><b>Демо успешно завершено!</b><br>Реальный заказ не был отправлен, оплата не списана.</span>';
 },matchMedia("(prefers-reduced-motion: reduce)").matches?150:1450);
});
const menu=get("menuToggle"), mobileMenu=get("mobileMenu");
function closeDialog(d,after){
 if(!d.open||d.classList.contains("is-closing"))return;
 const sliding=d===mobileMenu||d===get("cartDialog");
 if(!sliding||matchMedia("(prefers-reduced-motion: reduce)").matches){d.close();if(after)after();return;}
 d.classList.add("is-closing");
 setTimeout(()=>{d.close();d.classList.remove("is-closing");if(after)after();},280);
}
menu.addEventListener("click",()=>{if(!mobileMenu.open){mobileMenu.showModal();menu.setAttribute("aria-expanded","true");}});
mobileMenu.addEventListener("close",()=>menu.setAttribute("aria-expanded","false"));
mobileMenu.querySelectorAll(".mobile-links a").forEach(link=>link.addEventListener("click",e=>{
 e.preventDefault();const href=link.getAttribute("href");
 closeDialog(mobileMenu,()=>{location.hash=href;document.querySelector(href).scrollIntoView({block:"start"});});
}));
get("mobileCart").addEventListener("click",()=>closeDialog(mobileMenu,openCart));
["productDialog","cartDialog","mobileMenu"].forEach(id=>{
 const d=get(id);
 d.addEventListener("click",e=>{
   if(e.target===d){const rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeDialog(d);}
 });
 d.addEventListener("cancel",e=>{if(d===mobileMenu||d===get("cartDialog")){e.preventDefault();closeDialog(d);}});
});
matchMedia("(max-width:650px)").addEventListener("change",e=>{if(!e.matches&&mobileMenu.open)mobileMenu.close();});
const navLinks=[...document.querySelectorAll("#nav a,.mobile-links a")];
function syncNavigation(){const hash=location.hash;navLinks.forEach(a=>{const active=a.getAttribute("href")===hash&&hash!=="#";a.classList.toggle("current",active);if(active)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});}
window.addEventListener("hashchange",syncNavigation);syncNavigation();
renderProducts();renderCart();reveal();
