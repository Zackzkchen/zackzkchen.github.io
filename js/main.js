/* ============================================================
   Zhikai Chen — Portfolio · main.js
   Zero dependencies. Particle network, typing effect,
   scroll reveal, scrollspy nav, theme toggle.
   ============================================================ */
(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------
     1. Particle network background (hero ambiance)
     ---------------------------------------------------------- */
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let W = 0, H = 0, dpr = 1;
  const mouse = { x: null, y: null };

  function particleColor() {
    return getComputedStyle(document.documentElement)
      .getPropertyValue("--particle-color").trim() || "140, 180, 255";
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initParticles();
  }

  function initParticles() {
    const count = Math.min(Math.floor((W * H) / 16000), 110);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
    }));
  }

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);
    const col = particleColor();
    const LINK = 130;

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      // gentle attraction to cursor
      if (mouse.x !== null) {
        const dx = mouse.x - p.x, dy = mouse.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 180 && d > 0.001) {
          p.x += (dx / d) * 0.25;
          p.y += (dy / d) * 0.25;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${col}, 0.55)`;
      ctx.fill();
    }

    // connective tissue
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${col}, ${0.16 * (1 - d / LINK)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawParticles);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  window.addEventListener("mouseout", () => { mouse.x = null; mouse.y = null; }, { passive: true });

  resize();
  if (!prefersReducedMotion) {
    requestAnimationFrame(drawParticles);
  } else {
    // draw a single static frame
    ctx.clearRect(0, 0, W, H);
    const col = particleColor();
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${col}, 0.4)`;
      ctx.fill();
    }
  }

  /* ----------------------------------------------------------
     2. Typing effect (hero roles)
     ---------------------------------------------------------- */
  const roles = [
    "AI Security Researcher",
    "LLM Red Teamer",
    "Adversarial ML Engineer",
    "Deepfake Hunter",
    "Fuzzing Enthusiast",
  ];
  const typedEl = document.getElementById("typed");

  if (typedEl) {
    let roleIdx = 0, charIdx = 0, deleting = false;

    function tick() {
      const word = roles[roleIdx];
      typedEl.textContent = word.slice(0, charIdx);

      let delay = deleting ? 38 : 78;
      if (!deleting && charIdx === word.length) {
        delay = 1800; deleting = true;
      } else if (deleting && charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        delay = 350;
      } else {
        charIdx += deleting ? -1 : 1;
      }
      setTimeout(tick, delay);
    }

    if (prefersReducedMotion) {
      typedEl.textContent = roles[0];
    } else {
      setTimeout(tick, 600);
    }
  }

  /* ----------------------------------------------------------
     3. Scroll reveal — AOS-compatible, IntersectionObserver
     ---------------------------------------------------------- */
  const aosEls = document.querySelectorAll("[data-aos]");
  aosEls.forEach((el) => {
    const delay = el.getAttribute("data-aos-delay");
    if (delay) el.style.setProperty("--aos-delay", delay);
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("aos-animate");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  aosEls.forEach((el) => revealObserver.observe(el));

  /* ----------------------------------------------------------
     4. Nav: scrolled state, scrollspy, mobile menu
     ---------------------------------------------------------- */
  const nav = document.getElementById("nav");
  const navLinks = document.getElementById("navLinks");
  const burger = document.getElementById("navBurger");
  const links = navLinks.querySelectorAll(".nav__link");
  const sections = [...links].map((l) => document.getElementById(l.dataset.section)).filter(Boolean);

  function onScroll() {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const spyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          links.forEach((l) =>
            l.classList.toggle("is-active", l.dataset.section === entry.target.id)
          );
        }
      }
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spyObserver.observe(s));

  burger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("is-open");
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  links.forEach((l) =>
    l.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      burger.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    })
  );

  /* ----------------------------------------------------------
     5. Theme toggle (default dark, persisted)
     ---------------------------------------------------------- */
  const themeToggle = document.getElementById("themeToggle");
  const root = document.documentElement;

  const savedTheme = localStorage.getItem("zk-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("zk-theme", next);
  });

  /* ----------------------------------------------------------
     6. Project cards: cursor-tracked glow
     ---------------------------------------------------------- */
  document.querySelectorAll("a.project").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  /* ----------------------------------------------------------
     7. Contact form → mailto (no backend needed)
     ---------------------------------------------------------- */
  const form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const subject = encodeURIComponent(`[Portfolio] Message from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} <${email}>`);
      window.location.href = `mailto:zhikai_chen@outlook.com?subject=${subject}&body=${body}`;
    });
  }

  /* ----------------------------------------------------------
     8. Hero clock (UTC+8)
     ---------------------------------------------------------- */
  const clockEl = document.getElementById("heroClock");
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false, timeZone: "Asia/Shanghai",
    });
    const updateClock = () => { clockEl.textContent = fmt.format(new Date()); };
    updateClock();
    setInterval(updateClock, 1000);
  }
})();
