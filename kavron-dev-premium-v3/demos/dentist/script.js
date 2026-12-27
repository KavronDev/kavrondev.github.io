'use strict';
document.documentElement.classList.add('js');
const toggle=document.querySelector('.nav-toggle');
const drawer=document.getElementById('mobileNav');
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let drawerClosing=false;
function closeNav(after){
  if(!drawer.open||drawerClosing)return;
  const finish=()=>{drawer.close();drawer.classList.remove('is-closing');drawerClosing=false;if(after)after()};
  if(motion.matches){finish();return}
  drawerClosing=true;drawer.classList.add('is-closing');setTimeout(finish,280);
}
toggle.addEventListener('click',()=>{if(!drawer.open){drawer.showModal();toggle.setAttribute('aria-expanded','true')}});
drawer.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false')});
drawer.querySelector('.drawer-close').addEventListener('click',()=>closeNav());
drawer.addEventListener('cancel',e=>{e.preventDefault();closeNav()});
drawer.addEventListener('click',e=>{
  if(e.target!==drawer)return;
  const r=drawer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeNav();
});
drawer.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',e=>{
  e.preventDefault();
  const href=link.getAttribute('href');
  closeNav(()=>{location.hash=href;document.querySelector(href)?.scrollIntoView({block:'start'})});
}));
matchMedia('(max-width:1000px)').addEventListener('change',e=>{
  if(!e.matches&&drawer.open)closeNav();
});
const links=[...document.querySelectorAll('.nav a,.drawer-links a')];
function syncNav(){
  const hash=location.hash;
  links.forEach(a=>{
    const current=Boolean(hash)&&a.getAttribute('href')===hash;
    a.classList.toggle('current',current);
    if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange',syncNav);syncNav();
const header=document.querySelector('.header');
function syncHeader(){header.classList.toggle('scrolled',scrollY>12)}
window.addEventListener('scroll',syncHeader,{passive:true});syncHeader();

// Animate the native details element in both directions; retain native behavior
// for reduced motion, older browsers and when JavaScript is disabled.
document.querySelectorAll('.faq-list details').forEach(details=>{
  const summary=details.querySelector('summary');
  let animation=null,targetOpen=details.open;
  summary.addEventListener('click',e=>{
    if(motion.matches||typeof details.animate!=='function')return;
    e.preventDefault();
    const start=details.getBoundingClientRect().height;
    if(animation){animation.cancel();animation=null}
    targetOpen=!targetOpen;
    const css=getComputedStyle(details);
    const borders=parseFloat(css.borderTopWidth)+parseFloat(css.borderBottomWidth);
    const padding=parseFloat(css.paddingTop)+parseFloat(css.paddingBottom);
    details.style.height=start+'px';
    details.style.overflow='hidden';
    if(targetOpen)details.open=true;
    const end=targetOpen?details.scrollHeight+borders:summary.getBoundingClientRect().height+padding+borders;
    details.classList.toggle('is-expanded',targetOpen);
    details.classList.add('is-animating');
    animation=details.animate([{height:start+'px'},{height:end+'px'}],{duration:340,easing:'cubic-bezier(.22,.7,.22,1)',fill:'both'});
    animation.onfinish=()=>{
      details.open=targetOpen;details.style.height='';details.style.overflow='';
      details.classList.remove('is-animating');
      animation.cancel();animation=null;
    };
  });
  details.addEventListener('toggle',()=>{if(!animation){targetOpen=details.open;details.classList.toggle('is-expanded',details.open)}});
});
const filters = [...document.querySelectorAll('.filter')];
const cards = [...document.querySelectorAll('.service-card')];
filters.forEach(button=>button.addEventListener('click',()=>{
  const filter=button.dataset.filter;
  filters.forEach(el=>{
    el.classList.toggle('active',el===button);
    el.setAttribute('aria-pressed',String(el===button));
  });
  cards.forEach(card=>{
    card.hidden=filter!=='all'&&card.dataset.category!==filter;
    if(!card.hidden)card.classList.add('visible');
  });
}));
const service=document.getElementById('service');
const form=document.getElementById('booking-form');
const date=document.getElementById('date');
const time=document.getElementById('time');
const message=document.getElementById('form-message');
form.querySelector('[type=submit]').disabled=false;
const now=new Date();
date.min=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
document.querySelectorAll('[data-service]').forEach(link=>link.addEventListener('click',()=>{
  service.value=link.dataset.service;
  message.textContent='';
}));
form.addEventListener('input',()=>{message.textContent=''});
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!form.reportValidity())return;
  const displayDate=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(new Date(date.value+'T12:00:00'));
  message.textContent='✓ Демо-заявка создана: '+service.value+', '+displayDate+', '+time.value+'. Данные никуда не отправлены. Это не настоящая запись.';
});
if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.documentElement.classList.add('reveal-ready');
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}
    });
  },{threshold:.08});
  document.querySelectorAll('.reveal').forEach(element=>observer.observe(element));
}
