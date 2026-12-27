"use strict";

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function initHeader() {
    const header=$("#header"),toggle=$("#menuToggle"),drawer=$("#mobileNav");
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let closing=false;
    function closeDrawer(after){
      if(!drawer.open||closing)return;
      const finish=()=>{drawer.close();drawer.classList.remove("is-closing");closing=false;if(after)after()};
      if(motion.matches){finish();return}
      closing=true;drawer.classList.add("is-closing");setTimeout(finish,280);
    }
    toggle.addEventListener("click",()=>{if(!drawer.open){drawer.showModal();toggle.setAttribute("aria-expanded","true")}});
    drawer.addEventListener("close",()=>toggle.setAttribute("aria-expanded","false"));
    $(".drawer-close",drawer).addEventListener("click",()=>closeDrawer());
    drawer.addEventListener("cancel",e=>{e.preventDefault();closeDrawer()});
    drawer.addEventListener("click",e=>{
      if(e.target!==drawer)return;
      const r=drawer.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDrawer();
    });
    $$("a[href^='#']",drawer).forEach(link=>link.addEventListener("click",e=>{
      e.preventDefault();const href=link.getAttribute("href");
      closeDrawer(()=>{location.hash=href;$(href)?.scrollIntoView({block:"start"})});
    }));
    matchMedia("(max-width:900px)").addEventListener("change",e=>{if(!e.matches&&drawer.open)closeDrawer()});
    function updateHeader(){header.classList.toggle("is-scrolled",scrollY>24)}
    updateHeader();window.addEventListener("scroll",updateHeader,{passive:true});
    const links=$$(".nav a[href^='#'],.drawer-links a[href^='#']");
    function setCurrent(id){links.forEach(link=>{
      const current=link.hash==="#"+id;
      link.classList.toggle("is-current",current);
      if(current)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
    })}
    if("IntersectionObserver" in window){
      const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)setCurrent(entry.target.id)})},{rootMargin:"-20% 0px -55% 0px",threshold:0});
      [...new Set(links.map(link=>link.hash)),"#home","#reservation"].forEach(hash=>{const section=$(hash);if(section)observer.observe(section)});
    }
    window.addEventListener("hashchange",()=>setCurrent(location.hash.slice(1)));
  }

  function initReveal() {
    const elements = $$(".reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach(element => element.classList.add("is-visible"));
      return;
    }
    document.documentElement.classList.add("js");
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    elements.forEach(element => observer.observe(element));
  }

  function initLoader() {
    const root = document.documentElement;
    if (!root.classList.contains("is-loading")) return;
    const loader = $("#preloader");
    const begin = window.__eclatLoadStart || performance.now();
    let done = false;
    function finish() {
      if (done) return;
      done = true;
      const remaining = Math.max(0, 1050 - (performance.now() - begin));
      setTimeout(() => {
        root.classList.remove("is-loading");
        loader.classList.add("is-finished");
      }, remaining);
    }
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, {once:true});
    setTimeout(finish, 1700);
  }

  function initMenu() {
    const buttons = $$(".filter");
    const grid = $("#menuGrid");
    const dishes = $$(".dish", grid);
    const items = $$("#menuList [data-category]");
    const more = $("#menuMore");
    const showMore = $("#showMore");
    const count = $("#menuCount");
    const mobile = window.matchMedia("(max-width: 760px)");
    let active = "all";
    let expanded = false;

    function render() {
      const matched = dishes.filter(dish => active === "all" || dish.dataset.category === active);
      const limit = mobile.matches && active === "all" && !expanded ? 4 : matched.length;
      const visible = new Set(matched.slice(0,limit));
      buttons.forEach(button => {
        const selected = button.dataset.filter === active;
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      grid.classList.toggle("is-filtered", active !== "all");
      grid.dataset.filter = active;
      dishes.forEach(dish => {
        const shouldShow = visible.has(dish);
        const wasHidden = dish.hidden;
        dish.hidden = !shouldShow;
        if (shouldShow && wasHidden) {
          dish.classList.add("is-visible");
          dish.animate?.([{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"translateY(0)"}],{
            duration:window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:360,easing:"ease-out"
          });
        }
      });
      items.forEach(item => { item.hidden = active !== "all" && item.dataset.category !== active; });
      $("#menuDetail").hidden = items.every(item => item.hidden);
      more.hidden = !mobile.matches || active !== "all" || matched.length <= 4;
      count.textContent = `Показано ${visible.size} из ${matched.length} позиций`;
      showMore.textContent = expanded ? "Свернуть меню" : "Показать больше позиций";
      showMore.setAttribute("aria-expanded", String(expanded));
    }

    buttons.forEach(button => button.addEventListener("click", () => {
      active = button.dataset.filter;
      expanded = false;
      render();
    }));
    showMore.addEventListener("click", () => {
      expanded = !expanded;
      render();
      if (!expanded) more.scrollIntoView({block:"nearest",behavior:"auto"});
    });
    mobile.addEventListener("change", render);
    render();
  }

  function localDateValue(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
  }
  function initReservation() {
    const form = $("#reservationForm"), date = $("#date"), result = $("#reservationResult");
    const today = new Date();
    date.min = localDateValue(today);
    date.value = date.min;
    form.addEventListener("input", () => { result.hidden = true; });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const raw = values.get("date");
      const readable = new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric"}).format(new Date(raw + "T12:00:00"));
      const title = document.createElement("strong");
      title.textContent = "Ваш выбор готов";
      const guests = $("#guests").selectedOptions[0].textContent;
      const detail = document.createElement("span");
      detail.textContent = readable + ", " + values.get("time") + " · " + guests + ". Демо-заявка не отправлена; реальная бронь не создана.";
      result.replaceChildren(title,detail);
      result.hidden = false;
    });
  }

  function initFilm() {
    const dialog = $("#filmDialog");
    const video = $("#filmVideo");
    const close = $("#filmClose");
    let trigger;
    $$("[data-open-video]").forEach(button => button.addEventListener("click", () => {
      trigger = button;
      dialog.showModal();
      video.play().catch(() => {});
    }));
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => { video.pause(); if (trigger) trigger.focus(); });
  }

  initLoader();
  initHeader();
  initReveal();
  initMenu();
  initReservation();
  initFilm();
})();
