/* ==========================================================================
  Vanilla JS interactions
  - Sticky header style on scroll
  - Mobile burger menu
  - Reveal animations (IntersectionObserver)
  - Smooth close-on-click for nav links
  - Contact form: lightweight client-side confirmation
========================================================================== */

(() => {
  const header = document.querySelector("[data-header]");
  const burger = document.querySelector("[data-burger]");
  const nav = document.querySelector("[data-nav]");
  const backdrop = document.querySelector("[data-backdrop]");
  const year = document.querySelector("[data-year]");
  const form = document.querySelector("[data-form]");
  const statusEl = document.querySelector("[data-status]");

  if (year) year.textContent = String(new Date().getFullYear());

  // Sticky header: change style after small scroll
  const setHeaderState = () => {
    if (!header) return;
    header.classList.toggle("header--scrolled", window.scrollY > 14);
  };
  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  // Mobile menu open/close helpers
  const openMenu = () => {
    if (!burger || !nav || !backdrop) return;
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Fermer le menu");
    nav.classList.add("nav--open");
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    if (!burger || !nav || !backdrop) return;
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Ouvrir le menu");
    nav.classList.remove("nav--open");
    backdrop.hidden = true;
    document.body.style.overflow = "";
  };

  const toggleMenu = () => {
    if (!burger) return;
    const isOpen = burger.getAttribute("aria-expanded") === "true";
    isOpen ? closeMenu() : openMenu();
  };

  if (burger) burger.addEventListener("click", toggleMenu);
  if (backdrop) backdrop.addEventListener("click", closeMenu);

  // Close menu on link click (keeps native smooth-scroll)
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    const link = target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href === "#") return;
    closeMenu();
  });

  // ESC closes menu
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  // Reveal animations
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.18 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Contact form: simple UX feedback (no backend)
  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const setStatus = (message, type) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove("form__status--ok", "form__status--err");
    if (type === "ok") statusEl.classList.add("form__status--ok");
    if (type === "err") statusEl.classList.add("form__status--err");
  };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const message = String(fd.get("message") || "").trim();

      if (!name || !email || !message) {
        setStatus("Merci de remplir tous les champs.", "err");
        return;
      }
      if (!isValidEmail(email)) {
        setStatus("Email invalide. Vérifie le format.", "err");
        return;
      }

      setStatus("Message envoyé (simulation). Je reviens vers vous rapidement.", "ok");
      form.reset();
    });
  }
})();

