gsap.registerPlugin(ScrollTrigger);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const mm = gsap.matchMedia();
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Interações (funcionam com ou sem animação) ---------- */

// Menu mobile
const toggle = $(".menu-toggle");
const nav = $("#principal");
function setNav(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
  if (open && !reduce()) {
    gsap.from(nav.children, { y: -12, opacity: 0, stagger: 0.07, duration: 0.35, ease: "power2.out" });
  }
}
toggle.addEventListener("click", () => setNav(!nav.classList.contains("open")));
$$("a", nav).forEach((a) => a.addEventListener("click", () => setNav(false)));

// Acordeão do cardápio (animado com GSAP)
function openCategory(cat) {
  const panel = $(".category-items", cat);
  cat.classList.add("is-open");
  $(".category-trigger", cat).setAttribute("aria-expanded", "true");
  gsap.to($(".chevron", cat), { rotation: 180, duration: reduce() ? 0 : 0.3 });
  gsap.fromTo(panel, { height: 0 }, {
    height: "auto", duration: reduce() ? 0 : 0.5, ease: "power2.inOut",
    onComplete: () => ScrollTrigger.refresh(),
  });
  if (!reduce()) {
    gsap.from($$(".menu-item", cat), {
      y: 24, opacity: 0, stagger: 0.08, duration: 0.45, delay: 0.15, ease: "power2.out", clearProps: "all",
    });
  }
}
function closeCategory(cat) {
  const panel = $(".category-items", cat);
  $(".category-trigger", cat).setAttribute("aria-expanded", "false");
  gsap.to($(".chevron", cat), { rotation: 0, duration: reduce() ? 0 : 0.3 });
  gsap.to(panel, {
    height: 0, duration: reduce() ? 0 : 0.4, ease: "power2.inOut",
    onComplete: () => { cat.classList.remove("is-open"); ScrollTrigger.refresh(); },
  });
}
$$(".menu-category").forEach((cat) => {
  if (cat.classList.contains("is-open")) gsap.set($(".chevron", cat), { rotation: 180 });
  $(".category-trigger", cat).addEventListener("click", () =>
    cat.classList.contains("is-open") ? closeCategory(cat) : openCategory(cat)
  );
});

// Formulário de reserva
const form = $(".reservation-form");
const success = $(".success-card");
function swap(hideEl, showEl) {
  const done = () => {
    hideEl.hidden = true;
    showEl.hidden = false;
    if (!reduce()) gsap.from(showEl, { y: 30, opacity: 0, scale: 0.96, duration: 0.6, ease: "back.out(1.4)", clearProps: "all" });
    ScrollTrigger.refresh();
  };
  reduce()
    ? done()
    : gsap.to(hideEl, { opacity: 0, y: -20, duration: 0.3, onComplete: () => { gsap.set(hideEl, { clearProps: "all" }); done(); } });
}
form.addEventListener("submit", (e) => { e.preventDefault(); swap(form, success); });
$("#new-booking").addEventListener("click", () => { form.reset(); swap(success, form); });

/* ---------- Animações (só sem "reduzir movimento") ---------- */
mm.add("(prefers-reduced-motion: no-preference)", () => {
  // Entrada do header e do hero
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  intro
    .from(".site-header", { yPercent: -100, duration: 0.7 })
    .from(".site-header nav a, .crest", { y: -10, opacity: 0, stagger: 0.08, duration: 0.5 }, "-=0.3")
    .from(".hero-logo", { scale: 0.85, opacity: 0, duration: 1.2 }, "-=0.4")
    .from(".scroll-cue", { y: 20, opacity: 0, duration: 0.7 }, "-=0.4");

  // Seta do "Adentre a Taverna" pulsando
  gsap.to(".scroll-cue", { y: 8, duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2 });

  // Parallax do hero ao rolar
  gsap.fromTo(".hero-logo",
  { scale: 0.85, opacity: 0 },
  {
    scale: 1,
    opacity: 1,
    duration: 1.2,
    delay: 0.3,
    ease: "power2.out",
    clearProps: "transform,opacity"   // remove os estilos do GSAP no final
  }
);
  gsap.to(".hero", {
    backgroundPositionY: "30%", ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  // Títulos de seção
  $$(".section-title").forEach((t) => {
    gsap.timeline({ scrollTrigger: { trigger: t, start: "top 85%", once: true } })
      .from($("img", t), { scaleX: 0.6, opacity: 0, duration: 0.8, ease: "power3.out" })
      .from($("h2", t), { y: 20, opacity: 0, duration: 0.6, ease: "power2.out" }, "-=0.4");
  });

  // Textos de introdução
  $$(".intro").forEach((el) => {
    gsap.from(el.children, {
      y: 24, opacity: 0, stagger: 0.15, duration: 0.7, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    });
  });

  // Cards de "Sobre a Taverna"
  gsap.from(".story-grid article", {
    y: 50, opacity: 0, stagger: 0.12, duration: 0.8, ease: "power3.out",
    scrollTrigger: { trigger: ".story-grid", start: "top 85%", once: true },
  });

  // Zoom suave nas imagens dos cards ao passar o mouse
  $$(".space-card").forEach((card) => {
    const img = $("img", card);
    card.addEventListener("mouseenter", () => gsap.to(img, { scale: 1.07, duration: 0.5, ease: "power2.out" }));
    card.addEventListener("mouseleave", () => gsap.to(img, { scale: 1, duration: 0.5, ease: "power2.out" }));
  });

  // Cards de ambientes (reservas)
  gsap.from(".space-card", {
    y: 40, opacity: 0, scale: 0.95, stagger: 0.1, duration: 0.7, ease: "power3.out",
    scrollTrigger: { trigger: ".spaces", start: "top 85%", once: true },
  });

  // Livro do cardápio
  gsap.from(".menu-book", {
    y: 60, opacity: 0, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: ".menu-book", start: "top 90%", once: true },
  });

  // Formulário
  gsap.from(".reservation-form > *", {
    y: 20, opacity: 0, stagger: 0.07, duration: 0.5, ease: "power2.out",
    scrollTrigger: { trigger: ".reservation-form", start: "top 85%", once: true },
  });

  // Contatos
  gsap.from(".contact-collage", {
    scale: 0.92, opacity: 0, rotation: -1.5, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: ".contact-collage", start: "top 88%", once: true },
  });
  gsap.from(".contact-columns > div", {
    y: 40, opacity: 0, stagger: 0.2, duration: 0.8, ease: "power2.out",
    scrollTrigger: { trigger: ".contact-columns", start: "top 88%", once: true },
  });

  // Localização
  gsap.from(".location-grid > img", {
    x: -60, opacity: 0, rotation: -8, duration: 1, ease: "power3.out",
    scrollTrigger: { trigger: ".location-grid", start: "top 85%", once: true },
  });
  gsap.from(".location-grid > div > *", {
    x: 40, opacity: 0, stagger: 0.15, duration: 0.7, ease: "power2.out",
    scrollTrigger: { trigger: ".location-grid", start: "top 85%", once: true },
  });

  // Footer
  gsap.from("footer > *", {
    y: 30, opacity: 0, stagger: 0.2, duration: 0.8, ease: "power2.out",
    scrollTrigger: { trigger: "footer", start: "top 95%", once: true },
  });

  // Hover nos botões e etiquetas de preço
  $$(".medieval-button, .menu-item strong").forEach((el) => {
    el.addEventListener("mouseenter", () => gsap.to(el, { y: -3, filter: "brightness(1.15)", duration: 0.25 }));
    el.addEventListener("mouseleave", () => gsap.to(el, { y: 0, filter: "brightness(1)", duration: 0.25 }));
  });

  // Links do menu: leve elevação
  $$(".site-header nav a").forEach((a) => {
    a.addEventListener("mouseenter", () => gsap.to(a, { y: -2, duration: 0.2 }));
    a.addEventListener("mouseleave", () => gsap.to(a, { y: 0, duration: 0.2 }));
  });
});