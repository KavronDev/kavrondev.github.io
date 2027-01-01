'use strict';
const products=[
 {id:'sofa',name:'Oliva',kind:'Мягкая мебель',cat:'seating',price:8900,desc:'Скульптурные изгибы, фактурное букле и тёплое ореховое основание.',colors:[['Оливковый','#777b4d','none'],['Терракота','#b07e62','hue-rotate(-28deg) saturate(.8)'],['Песочный','#bcad93','saturate(.25) brightness(1.3)']]},
 {id:'lounge',name:'Sora',kind:'Мягкая мебель',cat:'seating',price:3850,desc:'Обволакивающая форма и насыщенный бархат для уютной гостиной.',colors:[['Винный','#742e37','none'],['Графитовый','#66656a','saturate(.15)'],['Терракота','#ac6345','hue-rotate(35deg) brightness(1.18)']]},
 {id:'lamp',name:'Luma',kind:'Освещение',cat:'light',price:1290,desc:'Органическое основание из дерева и мягкий тёплый свет.',colors:[['Орех / янтарь','#b58346','none']]},
 {id:'chair',name:'Vela',kind:'Стулья',cat:'chairs',price:1690,desc:'Натуральное дерево с плетёным сиденьем и спокойным силуэтом.',colors:[['Натуральный дуб','#bd955f','none'],['Тёмный дуб','#896245','brightness(.78)']]}
];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],fmt=v=>v.toLocaleString('ru-RU')+' сом.';
let choice=0,color=0,angle=0,filter='all',toastTimer,cart=[];
try{const saved=JSON.parse(localStorage.getItem('lunaro-cart')||'[]'); if(Array.isArray(saved)) cart=saved.filter(r=>products.some(p=>p.id===r.id)&&Number.isInteger(r.qty)&&r.qty>0&&r.qty<100)}catch{}
const featureImage=$('#feature-image'),turn=$('#turn'),thumbs=$('#thumbs'),swatches=$('#swatches');
function showProduct(i){choice=i;color=0;angle=0;const p=products[i];featureImage.src='assets/'+p.id+'.webp';featureImage.alt=p.name;turn.className='turn '+p.id+(modelMode?' model-on':'');setAngle(0);$('#feature-index').textContent=String(i+1).padStart(2,'0')+' / 04';$('#feature-type').textContent=p.kind.toUpperCase();$('#feature-name').textContent=p.name;$('#feature-description').textContent=p.desc;$('#feature-price').textContent=fmt(p.price);swatches.replaceChildren(...p.colors.map((c,k)=>{const b=document.createElement('button');b.type='button';b.style.background=c[1];b.setAttribute('aria-label',c[0]);b.setAttribute('aria-pressed',k===color);b.onclick=()=>setColor(k);return b}));$$('#thumbs button').forEach((b,k)=>b.setAttribute('aria-pressed',k===choice));setColor(0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)featureImage.animate([{opacity:.15,translate:'0 12px',scale:.94},{opacity:1,translate:'0 0',scale:1}],{duration:350,easing:'ease-out'});}
function setColor(i){color=i;const c=products[choice].colors[i];featureImage.style.filter=c[2]+' drop-shadow(0 22px 14px #0007)';if(c[2]==='none')featureImage.style.filter='drop-shadow(0 22px 14px #0007)';$('#color-label').textContent=c[0]+' · образец';if(modelMode)renderModel();$$('#swatches button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}
products.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',p.name);b.className='rail-card';b.innerHTML='<span class="rail-top"><strong>'+p.name+'</strong><small>0'+(i+1)+'</small></span><span class="rail-desc">'+p.kind+'</span><img alt="" src="assets/'+p.id+'.webp"><span class="rail-arrow">↗</span>';b.onclick=()=>showProduct(i);thumbs.append(b)});
let modelMode=false,viewer=null,modelLoading=false;
let modelNote=$('#model-note'), modeButton=$('#view-mode');
async function showModel(){
 if(modelMode)return true;
 if(modelLoading)return false;
 modelLoading=true;modelNote.textContent='Загрузка интерактивной модели…';
 try{
  if(!viewer){const module=await import('./viewer.js');viewer=module.createViewer($('#model-display'))}
  modelMode=true;turn.classList.add('model-on');modeButton.setAttribute('aria-pressed','true');modeButton.textContent='Фото / 3D';
  modelNote.textContent='Интерактивная 3D-модель · форма концептуальная';
  renderModel();return true;
 }catch(e){modelNote.textContent='3D недоступно на этом устройстве. Доступно фото.';return false}
 finally{modelLoading=false}
}
function showPhoto(){modelMode=false;turn.classList.remove('model-on');modeButton.setAttribute('aria-pressed','false');modeButton.textContent='⟳  3D / 360°';modelNote.textContent='Фото · нажмите 3D или потяните для поворота';setAngle(0)}
function renderModel(){if(viewer&&modelMode){viewer.product(products[choice].id,products[choice].colors[color][1]);viewer.angle(angle)}}
function setAngle(v){angle=((v%360)+360)%360;$('#angle').textContent=Math.round(angle)+'°';if(viewer&&modelMode)viewer.angle(angle)}
modeButton.onclick=()=>modelMode?showPhoto():showModel();
let dragX=null,startAngle=0;
turn.addEventListener('pointerdown',e=>{dragX=e.clientX;startAngle=angle;turn.setPointerCapture(e.pointerId)});
turn.addEventListener('pointermove',async e=>{if(dragX===null||Math.abs(e.clientX-dragX)<4)return;const v=startAngle+(e.clientX-dragX)*.75;if(!modelMode){if(await showModel())setAngle(v)}else setAngle(v)});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>turn.addEventListener(n,()=>dragX=null));
async function rotate(v){if(modelMode||await showModel())setAngle(angle+v)}
$('#rotateLeft').onclick=()=>rotate(-25);$('#rotateRight').onclick=()=>rotate(25);
turn.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-25:25)}});
function notify(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2200)}
function add(id,c=0,b){let p=products.find(p=>p.id===id),name=p.colors[c][0],r=cart.find(r=>r.id===id&&r.color===c);if(r)r.qty=Math.min(99,r.qty+1);else cart.push({id,color:c,qty:1});save();notify(p.name+' добавлен в корзину');if(b){let old=b.innerHTML;b.classList.add('added');b.innerHTML=b.id==='feature-add'?'Добавлено <span>✓</span>':'✓';setTimeout(()=>{b.classList.remove('added');b.innerHTML=old},900)}}
$('#feature-add').onclick=()=>add(products[choice].id,color,$('#feature-add'));
function renderCatalog(){const grid=$('#product-grid');grid.replaceChildren();products.filter(p=>filter==='all'||p.cat===filter).forEach(p=>{let article=document.createElement('article');article.className='product-card';article.innerHTML='<div class="card-image"><span class="prod-category">'+p.kind+'</span><img loading="lazy" src="assets/'+p.id+'.webp" alt="'+p.name+'"></div><div class="card-info"><div><h3>'+p.name+'</h3><p>'+fmt(p.price)+'</p></div><button class="quick-add" aria-label="Добавить '+p.name+' в корзину">+</button></div>';article.querySelector('button').onclick=e=>add(p.id,0,e.currentTarget);article.querySelector('.card-image').onclick=()=>{showProduct(products.indexOf(p));$('#collection').scrollIntoView({behavior:'smooth'})};grid.append(article)})}
$$('.filters button').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;$$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderCatalog()});
const cartDialog=$('#cart-dialog'),menuDialog=$('#menu-dialog');
function openDialog(d){if(!d.open){d.showModal();document.body.style.overflow='hidden';if(d===menuDialog)$('.menu-toggle').setAttribute('aria-expanded','true')}}
function closeDialog(d){if(!d.open||d.classList.contains('closing'))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){d.close();return}d.classList.add('closing');setTimeout(()=>{d.classList.remove('closing');d.close()},250)}
[cartDialog,menuDialog].forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d)}});d.querySelector('.close-dialog').onclick=()=>closeDialog(d);d.addEventListener('close',()=>{document.body.style.overflow='';if(d===menuDialog)$('.menu-toggle').setAttribute('aria-expanded','false')})});
$('.menu-toggle').onclick=()=>openDialog(menuDialog);$('.cart-open').onclick=()=>{renderCart();openDialog(cartDialog)};$$('#menu-dialog a').forEach(a=>a.addEventListener('click',()=>{menuDialog.close()}));
function save(){try{localStorage.setItem('lunaro-cart',JSON.stringify(cart))}catch{}$('.count').textContent=cart.reduce((a,r)=>a+r.qty,0);renderCart()}
function renderCart(){const list=$('#cart-list');list.replaceChildren();if(!cart.length){const p=document.createElement('p');p.style.padding='24px 0';p.textContent='Корзина пока пуста.';list.append(p)}let total=0;cart.forEach((r,i)=>{const p=products.find(p=>p.id===r.id);if(!p)return;total+=p.price*r.qty;let row=document.createElement('div');row.className='cart-row';const which=p.colors[r.color]||p.colors[0];row.innerHTML='<img src="assets/'+p.id+'.webp" alt=""><div><h3>'+p.name+'</h3><p>'+which[0]+' · '+fmt(p.price)+'</p><div class="cart-qty"><button aria-label="Уменьшить количество">−</button><span>'+r.qty+'</span><button aria-label="Увеличить количество">+</button></div></div>';row.querySelector('img').style.filter=which[2];let [minus,plus]=row.querySelectorAll('button');minus.onclick=()=>{r.qty--;if(r.qty<=0)cart.splice(i,1);save()};plus.onclick=()=>{r.qty=Math.min(99,r.qty+1);save()};list.append(row)});$('#cart-total').textContent=fmt(total);$('#checkout').disabled=!cart.length}
$('#checkout').onclick=()=>{if(!cart.length)return;cart=[];save();closeDialog(cartDialog);notify('Демо-заказ оформлен. Оплата не производится.')};
const hero=$('.hero-stage'),furniture=$('.hero-furniture');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;let r=hero.getBoundingClientRect();furniture.style.setProperty('--mx',((e.clientX-r.left-r.width/2)*.025)+'px');furniture.style.setProperty('--my',((e.clientY-r.top-r.height/2)*.02)+'px')});hero.addEventListener('pointerleave',()=>{furniture.style.setProperty('--mx','0px');furniture.style.setProperty('--my','0px')})}
const links=$$('.desktop a');links.forEach(a=>a.addEventListener('click',()=>links.forEach(x=>x.classList.toggle('active',x===a))));
showProduct(0);renderCatalog();save();

const heroMap=$$('.hero-indicator button');
heroMap.forEach(btn=>btn.onclick=()=>{
  const ix=Number(btn.dataset.heroIndex),p=products[ix];const others=products.filter(x=>x.id!==p.id);
  const main=$('.hero-sofa');furniture.dataset.hero=p.id;main.src='assets/'+p.id+'.webp';main.alt=p.name;
  ['.side-left','.side-right','.far-left'].forEach((sel,j)=>{const im=$(sel);im.src='assets/'+others[j].id+'.webp';im.alt=others[j].name});
  $('.product-caption').lastChild.textContent=' '+p.name+' · '+p.kind;heroMap.forEach(b=>b.setAttribute('aria-pressed',b===btn));showProduct(ix);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)main.animate([{opacity:.25,scale:.92},{opacity:1,scale:1}],{duration:400,easing:'ease-out'});
});

// Decorative reveal fallback for older mobile browsers.
if(!CSS.supports('(animation-timeline: view()) and (animation-range: entry)')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.15});
 $$('.reveal').forEach(el=>{el.classList.add('reveal-fallback');observer.observe(el)})
}
const observedSections=[['.hero',0],['#collection',1],['#studio',2],['.lookbook',2],['#catalog',1],['.material',2]];
const navObserver=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){const i=Number(e.target.dataset.navIndex);links.forEach((a,k)=>a.classList.toggle('active',i===k));}}},{rootMargin:'-28% 0px -45% 0px'});
observedSections.forEach(([sel,i])=>{const el=$(sel);if(el){el.dataset.navIndex=i;navObserver.observe(el)}});
