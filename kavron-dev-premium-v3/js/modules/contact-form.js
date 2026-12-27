(function () {
  "use strict";

  // Confirmed KAVRON.DEV business contacts. No backend, credentials or auto-send.
  const CONTACTS = {
    telegram: "https://t.me/KavronDev",
    whatsapp: "https://wa.me/992447777724",
    email: "kavron.dev@gmail.com"
  };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let form, statusEl, panel;

  function getDict() {
    const lang = document.documentElement.dataset.lang || "ru";
    return (window.KAVRON_TRANSLATIONS && window.KAVRON_TRANSLATIONS[lang]) || {};
  }
  function field(name) { return form.elements[name]; }
  function value(name) { return (field(name)?.value || "").trim(); }
  function setError(name, key) {
    const el = field(name);
    const err = form.querySelector(`[data-error-for="${name}"]`);
    el?.classList.toggle("is-invalid", !!key);
    el?.setAttribute("aria-invalid", key ? "true" : "false");
    if (err) { err.textContent = key ? (getDict()[key] || "") : ""; err.dataset.errorKey = key || ""; }
  }
  function validate() {
    const checks = [
      ["name", value("name").length >= 2, "contact_err_name"],
      ["email", !value("email") || EMAIL_RE.test(value("email")), "contact_err_email"],
      ["projectType", !!value("projectType"), "contact_err_type"],
      ["budget", !!value("budget"), "contact_err_budget"],
      ["message", value("message").length >= 15, "contact_err_msg"]
    ];
    checks.forEach(([name, valid, key]) => setError(name, valid ? "" : key));
    const first = checks.find(([,valid]) => !valid);
    if (first) field(first[0])?.focus();
    return !first;
  }

  function selectText(name) {
    return field(name).selectedOptions[0]?.textContent.trim() || value(name);
  }

  function prepareDraft() {
    const d = getDict();
    const subject = d.contact_draft_subject || "KAVRON.DEV";
    const lines = [
      subject,
      `${d.contact_form_name_label || "Name"}: ${value("name")}`,
      ...(value("email") ? [`Email: ${value("email")}`] : []),
      `${d.contact_form_type_label || "Project"}: ${selectText("projectType")}`,
      `${d.contact_form_budget_label || "Budget"}: ${selectText("budget")}`,
      "",
      `${d.contact_form_msg_label || "Message"}:`,
      value("message")
    ];
    const draft = lines.join("\n");
    const encoded = encodeURIComponent(draft);
    form.querySelector("#delivery-telegram").href = CONTACTS.telegram + "?text=" + encoded;
    form.querySelector("#delivery-whatsapp").href = CONTACTS.whatsapp + "?text=" + encoded;
    form.querySelector("#delivery-email").href = "mailto:" + CONTACTS.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encoded;
    statusEl.className = "form-status is-info is-visible";
    statusEl.textContent = d.contact_status_demo || "Draft ready. Please select a channel.";
    panel.hidden = false;
  }

  function clearDraft() {
    panel.hidden = true;
    statusEl.className = "form-status";
    statusEl.textContent = "";
    panel.querySelectorAll("a").forEach(link => link.removeAttribute("href"));
  }

  function initContact() {
    form = document.getElementById("contact-form");
    if (!form) return;
    panel = document.getElementById("contact-delivery");
    statusEl = document.getElementById("cf-status");
    if (!panel || !statusEl) return;
    form.addEventListener("submit", event => {
      event.preventDefault();
      clearDraft();
      if (validate()) prepareDraft();
    });
    form.addEventListener("input", event => {
      if (event.target.name) setError(event.target.name, "");
      clearDraft();
    });
    form.addEventListener("change", event => {
      if (event.target.name) setError(event.target.name, "");
      clearDraft();
    });
    new MutationObserver(() => {
      form.querySelectorAll(".form-error").forEach(el => {
        if (el.dataset.errorKey) el.textContent = getDict()[el.dataset.errorKey] || "";
      });
      if (!panel.hidden) prepareDraft();
    }).observe(document.documentElement, {attributes:true,attributeFilter:["data-lang"]});
  }
  window.KavronContact = {init:initContact};
})();
