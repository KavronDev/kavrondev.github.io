(function () {
  "use strict";

  /* ============================================================
     PROJECTS — 3 демо-лоиҳа
     Вақте файли demo сохта шуд → ready: true гузор.
     Тугмаи "Скоро" худкор фаъол мешавад ва ба demoUrl мебарад.
     ============================================================ */
  const PROJECTS = [
    {
      id: "restaurant",
      span: "is-large",
      typeKey: "project_1_type",
      titleKey: "project_1_title",
      descKey: "project_1_desc",
      stack: ["HTML5", "CSS3", "Vanilla JS", "Google Fonts"],
      url: "eclat-restaurant.demo",
      mockup: "restaurant",
      demoUrl: "demos/restaurant/index.html",
      ready: true
    },
    {
      id: "store",
      span: "is-medium",
      typeKey: "project_2_type",
      titleKey: "project_2_title",
      descKey: "project_2_desc",
      stack: ["HTML5", "CSS3", "Vanilla JS", "Cart UI"],
      url: "aura-parfumerie.demo",
      mockup: "store",
      demoUrl: "demos/store/index.html",
      ready: true
    },
    {
      id: "dentist",
      span: "is-wide",
      typeKey: "project_3_type",
      titleKey: "project_3_title",
      descKey: "project_3_desc",
      stack: ["HTML5", "CSS3", "Vanilla JS", "Responsive UI"],
      url: "denta-clinic.demo",
      mockup: "dentist",
      demoUrl: "demos/dentist/index.html",
      ready: true
    }
  ];

  /* ============================================================
     MOCKUP HTML — 3 услуби гуногун
     ============================================================ */
  function getMockupHTML(kind) {
    const items = {
      restaurant:{brand:"ÉCLAT.",headline:"Вкус, который<br><em>остаётся.</em>",caption:"ART OF DINING",cta:"Смотреть меню",images:["hero","starter","steak","dessert"]},
      store:{brand:"AURA.",headline:"Невидимая<br>форма <em>роскоши.</em>",caption:"MAISON DE PARFUM",cta:"Коллекция",images:["hero","vert","azur","rouge"]},
      dentist:{brand:"DENTA",headline:"Забота, которая<br><em>вызывает улыбку.</em>",caption:"СТОМАТОЛОГИЯ",cta:"Записаться",images:["hero","room","consultation"]}
    };
    const p=items[kind];
    const folder="demos/"+kind+"/assets/";
    return '<div class="project-shot shot-'+kind+'" aria-hidden="true">'+
      '<div class="shot-top"><b>'+p.brand+'</b><span class="shot-menu"><i></i><i></i><i></i></span></div>'+
      '<div class="shot-hero"><div class="shot-copy"><span>'+p.caption+'</span><strong>'+p.headline+'</strong><i>'+p.cta+'</i></div><img src="'+folder+p.images[0]+'.jpg" alt="" loading="lazy"></div>'+
      '<div class="shot-gallery">'+p.images.slice(1).map(img=>'<img src="'+folder+img+'.jpg" alt="" loading="lazy">').join("")+'</div></div>';
  }

  /* ============================================================
     BUILD CARD
     ============================================================ */
  function buildCard(project, dict) {
    const card = document.createElement("article");
    card.className = `project-card ${project.span} scroll-reveal`;
    card.dataset.id = project.id;

    const type = dict[project.typeKey] || "";
    const title = dict[project.titleKey] || "";
    const desc = dict[project.descKey] || "";
    const stackHTML = project.stack.map((t) => `<span>${t}</span>`).join("");
    const isReady = !!project.ready;

    const linkLabelKey = isReady ? "projects_view" : "projects_soon";
    const linkLabelDefault = isReady ? "Открыть демо" : "Скоро";
    const linkIcon = isReady
      ? "M7 17 17 7M9 7h8v8"
      : "M5 12h14M13 6l6 6-6 6";

    card.innerHTML = `
      <div class="project-preview">
        <div class="project-browser">
          <span class="pb-dot r"></span>
          <span class="pb-dot y"></span>
          <span class="pb-dot g"></span>
          <span class="pb-url">${project.url}</span>
        </div>
        <div class="project-preview-inner">
          ${getMockupHTML(project.mockup)}
        </div>
      </div>

      <div class="project-body">
        <div class="project-meta">
          <span class="project-type">${type}</span>
          <span class="project-demo" data-i18n="projects_demo_badge">DEMO</span>
        </div>
        <h3 class="project-title">${title}</h3>
        <p class="project-desc">${desc}</p>
        <div class="project-stack">${stackHTML}</div>
        <div class="project-footer">
          ${isReady ? `<a href="${project.demoUrl}" target="_blank" rel="noopener" class="project-link project-open"><span data-i18n="${linkLabelKey}">${dict[linkLabelKey] || linkLabelDefault}</span><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="${linkIcon}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>` : ""}
          <button type="button" class="project-detail"><span data-i18n="projects_details">${dict.projects_details || "Подробнее"}</span><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m9 18 6-6-6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
        </div>
      </div>
    `;

    return card;
  }

  /* ============================================================
     SPOTLIGHT (cursor follow)
     ============================================================ */
  function attachSpotlight(card) {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty("--mx", x + "%");
      card.style.setProperty("--my", y + "%");
    });
  }

  /* ============================================================
     MODAL
     ============================================================ */
  let modal, previewEl, typeEl, titleEl, descEl, stackEl, demoBtn, returnFocus;

  function openModal(project, dict, trigger) {
    if (!modal) return;

    const type = dict[project.typeKey] || "";
    const title = dict[project.titleKey] || "";
    const desc = dict[project.descKey] || "";
    const isReady = !!project.ready;

    typeEl.textContent = type;
    titleEl.textContent = title;
    descEl.textContent = desc;
    stackEl.innerHTML = project.stack.map((t) => `<span>${t}</span>`).join("");

    previewEl.innerHTML = `
      <div class="project-browser">
        <span class="pb-dot r"></span>
        <span class="pb-dot y"></span>
        <span class="pb-dot g"></span>
        <span class="pb-url">${project.url}</span>
      </div>
      <div class="project-preview-inner">${getMockupHTML(project.mockup)}</div>
    `;

    if (demoBtn) {
      if (isReady) {
        demoBtn.classList.remove("is-disabled");
        demoBtn.removeAttribute("aria-disabled");
        demoBtn.setAttribute("href", project.demoUrl);
        demoBtn.setAttribute("target", "_blank");
        demoBtn.setAttribute("rel", "noopener");
        demoBtn.textContent = dict.projects_modal_open || "Открыть демо-сайт";
      } else {
        demoBtn.classList.add("is-disabled");
        demoBtn.setAttribute("aria-disabled", "true");
        demoBtn.removeAttribute("href");
        demoBtn.removeAttribute("target");
        demoBtn.removeAttribute("rel");
        demoBtn.textContent = dict.projects_modal_soon || "Скоро";
      }
    }

    const inquiry=modal.querySelector("#pm-project-inquiry");
    if(inquiry)inquiry.dataset.projectType=project.id==="store"?"ecommerce":"website";
    returnFocus=trigger||document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modal.querySelector(".pm-close")?.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  }

  /* ============================================================
     RENDER
     ============================================================ */
  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    const lang = document.documentElement.dataset.lang || "ru";
    const dict = (window.KAVRON_TRANSLATIONS && window.KAVRON_TRANSLATIONS[lang]) || {};

    grid.innerHTML = "";

    PROJECTS.forEach((p) => {
      const card = buildCard(p, dict);
      attachSpotlight(card);
      const detail=card.querySelector(".project-detail");
      detail.addEventListener("click", () => openModal(p, dict, detail));
      card.querySelector(".project-preview").addEventListener("click",()=>openModal(p,dict,detail));
      grid.appendChild(card);
    });

    // Re-init scroll reveal for new cards
    if (window.KavronScrollReveal && typeof window.KavronScrollReveal.init === "function") {
      window.KavronScrollReveal.init();
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  function initProjects() {
    modal = document.getElementById("project-modal");
    if (!modal) return;

    previewEl = document.getElementById("pm-preview");
    typeEl = document.getElementById("pm-type");
    titleEl = document.getElementById("pm-title");
    descEl = document.getElementById("pm-desc");
    stackEl = document.getElementById("pm-stack");
    demoBtn = document.getElementById("pm-demo-link");

    modal.querySelector("#pm-project-inquiry")?.addEventListener("click",e=>{
      const select=document.getElementById("cf-type");
      if(select&&!select.value){
        select.value=e.currentTarget.dataset.projectType||"website";
        select.dispatchEvent(new Event("change",{bubbles:true}));
      }
    });
    modal.querySelectorAll("[data-pm-close]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (e) => {
      if(!modal.classList.contains("is-open"))return;
      if(e.key==="Escape"){closeModal();return}
      if(e.key==="Tab"){
        const controls=[...modal.querySelectorAll("button:not([disabled]),a[href]")].filter(el=>el.getClientRects().length);
        const first=controls[0],last=controls[controls.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    });

    renderProjects();

    // Re-render on language change
    const observer = new MutationObserver(() => renderProjects());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-lang"]
    });
  }

  window.KavronProjects = {
    init: initProjects,
    render: renderProjects
  };
})();