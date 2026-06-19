/* ============================================
   AURELIA JEWELS — Interactions
   ============================================ */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Loading screen ---- */
  window.addEventListener("load", function () {
    const loader = document.getElementById("loader");
    if (loader) setTimeout(() => loader.classList.add("is-done"), 1400);
  });

  /* ---- Year ---- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Header scroll state + progress ---- */
  const header = document.getElementById("header");
  const progress = document.getElementById("scrollProgress");
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 40);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile nav ---- */
  const navToggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---- Reveal on scroll ---- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e, i) => {
          if (e.isIntersecting) {
            const delay = e.target.parentElement
              ? Array.prototype.indexOf.call(e.target.parentElement.children, e.target) * 80
              : 0;
            setTimeout(() => e.target.classList.add("is-visible"), Math.min(delay, 320));
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---- Hero parallax + general parallax ---- */
  const parallaxEls = document.querySelectorAll("[data-parallax]");
  if (!prefersReduced) {
    window.addEventListener(
      "scroll",
      function () {
        const y = window.scrollY;
        parallaxEls.forEach((el) => {
          const speed = parseFloat(el.getAttribute("data-parallax")) || 0.2;
          el.style.transform = "translate3d(0," + y * speed + "px,0)";
        });
      },
      { passive: true }
    );
  }

  /* ---- Timeline progressive fill + active steps ---- */
  const timeline = document.getElementById("timeline");
  if (timeline) {
    const fill = document.createElement("span");
    fill.className = "timeline__line-fill";
    timeline.appendChild(fill);
    const steps = timeline.querySelectorAll(".timeline__step");
    const updateHorizontal = () => {
      const r = timeline.getBoundingClientRect();
      const vh = window.innerHeight;
      // Progress 0..1 from when timeline enters bottom 80% until it leaves top 20%
      const start = vh * 0.85;
      const end = vh * 0.2;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.5)));
      fill.style.width = (p * 90) + "%";
      steps.forEach((s, i) => {
        const threshold = i / (steps.length - 1);
        s.classList.toggle("is-active", p >= threshold - 0.01);
      });
    };
    updateHorizontal();
    window.addEventListener("scroll", updateHorizontal, { passive: true });
    window.addEventListener("resize", updateHorizontal);
  }

  /* ---- Legacy vertical timeline progress ---- */
  document.querySelectorAll(".legacy__timeline").forEach((tl) => {
    const fill = document.createElement("span");
    fill.className = "legacy__line-fill";
    tl.prepend(fill);
    const items = tl.querySelectorAll(".legacy__item");
    const updateVertical = () => {
      const r = tl.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.8;
      const end = vh * 0.25;
      const span = start - end + r.height * 0.4;
      const p = Math.min(1, Math.max(0, (start - r.top) / span));
      fill.style.height = (p * 100) + "%";
      const fillBottom = r.top + r.height * p;
      items.forEach((it) => {
        const ir = it.getBoundingClientRect();
        it.classList.toggle("is-active", fillBottom >= ir.top + 8);
      });
    };
    updateVertical();
    window.addEventListener("scroll", updateVertical, { passive: true });
    window.addEventListener("resize", updateVertical);
  });
  {
    // legacy fill placeholder block end
  }

  /* ---- 3D tilt + glass shine ---- */
  if (!prefersReduced && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const shine = card.querySelector(".glass-card__shine");
      card.addEventListener("mousemove", (ev) => {
        const r = card.getBoundingClientRect();
        const px = (ev.clientX - r.left) / r.width;
        const py = (ev.clientY - r.top) / r.height;
        const rx = (py - 0.5) * -10;
        const ry = (px - 0.5) * 12;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        if (shine) {
          shine.style.setProperty("--mx", px * 100 + "%");
          shine.style.setProperty("--my", py * 100 + "%");
        }
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---- Custom cursor — DISABLED ---- */
  // Custom cursor removed per design update; hidden via CSS too.

  /* ---- Dual Video Panel Navigation ---- */
  (function () {
    var section = document.getElementById("dualVideoSection");
    if (!section) return;
    var panels = Array.prototype.slice.call(section.querySelectorAll(".dual-panel"));
    var dots = Array.prototype.slice.call(section.querySelectorAll(".dual-nav__dot"));
    var prevBtn = section.querySelector(".dual-nav__btn--prev");
    var nextBtn = section.querySelector(".dual-nav__btn--next");
    if (!panels.length) return;

    var current = -1;

    function setActive(idx) {
      current = idx;
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i === idx); });
      panels.forEach(function (p, i) {
        p.classList.toggle("dual-panel--highlighted", i === idx);
        p.classList.toggle("dual-panel--dimmed", idx >= 0 && i !== idx);
      });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () { setActive(i); });
    });
    if (prevBtn) prevBtn.addEventListener("click", function () {
      setActive(current <= 0 ? panels.length - 1 : current - 1);
    });
    if (nextBtn) nextBtn.addEventListener("click", function () {
      setActive(current >= panels.length - 1 ? 0 : current + 1);
    });

    panels.forEach(function (p, i) {
      p.addEventListener("mouseenter", function () { setActive(i); });
      p.addEventListener("mouseleave", function () {
        dots.forEach(function (d) { d.classList.remove("is-active"); });
        panels.forEach(function (pn) { pn.classList.remove("dual-panel--highlighted", "dual-panel--dimmed"); });
        current = -1;
      });
    });
  })();

  /* ---- Floating particles ---- */
  const canvas = document.getElementById("particles");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w, h, particles;
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(70, Math.floor(w / 22));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.4,
        vy: Math.random() * 0.4 + 0.1,
        vx: (Math.random() - 0.5) * 0.25,
        a: Math.random() * 0.5 + 0.2,
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
        if (p.x < -5) p.x = w + 5;
        if (p.x > w + 5) p.x = -5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,161,74,${p.a})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    resize();
    draw();
    window.addEventListener("resize", resize);
  }

  /* ---- Lightbox ---- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = document.getElementById("lightboxClose");
  if (lightbox && lightboxImg) {
    document.querySelectorAll("[data-lightbox] img").forEach((img) => {
      img.addEventListener("click", () => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
      });
    });
    function close() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
    }
    lightboxClose && lightboxClose.addEventListener("click", close);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---- Forms ---- */
  const contactForm = document.getElementById("contactForm");
  const formSuccess = document.getElementById("formSuccess");

  // Name field — letters and spaces only
  const nameInput = document.getElementById("name");
  if (nameInput) {
    nameInput.addEventListener("keydown", (e) => {
      const allowed = ["Backspace","Delete","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Tab","Home","End"," "];
      if (!allowed.includes(e.key) && !/^[A-Za-z]$/.test(e.key)) {
        e.preventDefault();
      }
    });
    nameInput.addEventListener("input", () => {
      nameInput.value = nameInput.value.replace(/[^A-Za-z\s]/g, "");
    });
    nameInput.addEventListener("paste", (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData("text");
      nameInput.value = pasted.replace(/[^A-Za-z\s]/g, "").slice(0, 60);
    });
  }

  // Phone field — numbers only
  const phoneInput = document.getElementById("phone");
  if (phoneInput) {
    phoneInput.addEventListener("keydown", (e) => {
      const allowed = ["Backspace","Delete","ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Tab","Home","End"];
      if (!allowed.includes(e.key) && !/^[0-9]$/.test(e.key)) {
        e.preventDefault();
      }
    });
    phoneInput.addEventListener("input", () => {
      phoneInput.value = phoneInput.value.replace(/[^0-9]/g, "");
    });
    phoneInput.addEventListener("paste", (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData("text");
      phoneInput.value = pasted.replace(/[^0-9]/g, "").slice(0, 15);
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }
      contactForm.reset();
      if (formSuccess) {
        formSuccess.hidden = false;
        setTimeout(() => (formSuccess.hidden = true), 6000);
      }
    });
  }
  const newsForm = document.getElementById("newsForm");
  if (newsForm) {
    newsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = newsForm.querySelector("input");
      if (input && input.checkValidity()) {
        input.value = "";
        input.placeholder = "Subscribed — thank you";
      } else {
        newsForm.reportValidity();
      }
    });
  }

  // Fade hero video in once it can play — pendant image shows as fallback meanwhile
  const heroVideo = document.querySelector('.hero__video');
  if (heroVideo) {
    const fadeIn = () => {
      heroVideo.style.transition = 'opacity 1.2s ease';
      heroVideo.style.opacity = '1';
    };
    heroVideo.addEventListener('canplaythrough', fadeIn, { once: true });
    heroVideo.addEventListener('playing', fadeIn, { once: true });
  }
})();
