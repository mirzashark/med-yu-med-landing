(() => {
  "use strict";

  const preloader = document.getElementById("preloader");
  const header = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  // 1. Preloader & Hero Staggered Entrance
  const revealHero = () => {
    const heroItems = document.querySelectorAll(".reveal-hero, .hero-visual .reveal-scale");
    heroItems.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add("is-visible");
      }, 110 * index);
    });
  };

  window.addEventListener("load", () => {
    setTimeout(() => {
      if (preloader) preloader.classList.add("is-done");
      revealHero();
    }, 650);
  });

  // Fallback in case load takes too long
  setTimeout(() => {
    if (preloader && !preloader.classList.contains("is-done")) {
      preloader.classList.add("is-done");
      revealHero();
    }
  }, 2200);

  // 2. Scroll Progress, Sticky Header & Parallax
  const parallaxNodes = document.querySelectorAll("[data-parallax]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    if (header) {
      header.classList.toggle("scrolled", scrollTop > 36);
    }

    if (!prefersReducedMotion) {
      parallaxNodes.forEach((node) => {
        const speed = parseFloat(node.dataset.parallax || "0");
        const rect = node.getBoundingClientRect();
        const offset = (rect.top - window.innerHeight * 0.5) * speed;
        node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 3. Intersection Observer for Scroll Reveals & Stat Counters
  const animateCounter = (el) => {
    if (el.dataset.counted) return;
    el.dataset.counted = "true";

    const target = parseFloat(el.dataset.target || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1300;
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = (target * eased).toFixed(decimals);
      el.textContent = `${current}${suffix}`;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");

        if (entry.target.classList.contains("stat-number")) {
          animateCounter(entry.target);
        }

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  document.querySelectorAll(".reveal-up, .reveal-scale, .stat-number").forEach((el) => {
    if (!el.closest(".hero")) {
      observer.observe(el);
    }
  });

  // 4. Mobile Navigation Drawer
  if (menuToggle && mobileDrawer) {
    const toggleDrawer = (force) => {
      const isOpen = typeof force === "boolean" ? force : !mobileDrawer.classList.contains("open");
      mobileDrawer.classList.toggle("open", isOpen);
      mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    };

    menuToggle.addEventListener("click", () => toggleDrawer());
    mobileDrawer.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => toggleDrawer(false));
    });
  }

  // 5. Treatment Category Filtering
  const filterButtons = document.querySelectorAll(".filter-btn");
  const treatmentCards = document.querySelectorAll(".treatment-card");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      treatmentCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  // 6. Interactive Booking Modal & WhatsApp Concierge Builder
  const modal = document.getElementById("booking-modal");
  const closeBookingBtn = document.getElementById("close-booking");
  const bookingForm = document.getElementById("booking-form");
  const bookingSuccess = document.getElementById("booking-success");
  const locationSelect = document.getElementById("booking-location");
  const treatmentSelect = document.getElementById("booking-treatment");
  const dateInput = document.getElementById("booking-date");
  const whatsappDirectLink = document.getElementById("whatsapp-direct-link");

  if (dateInput) {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    dateInput.min = new Date().toISOString().split("T")[0];
    dateInput.value = tomorrow;
  }

  const openModal = (treatment, location) => {
    if (!modal) return;
    if (bookingForm) bookingForm.hidden = false;
    if (bookingSuccess) bookingSuccess.hidden = true;

    if (treatment && treatmentSelect) {
      const option = Array.from(treatmentSelect.options).find(
        (opt) => opt.value.toLowerCase() === treatment.toLowerCase()
      );
      if (option) {
        treatmentSelect.value = option.value;
      } else {
        const customOpt = document.createElement("option");
        customOpt.value = treatment;
        customOpt.textContent = treatment;
        treatmentSelect.appendChild(customOpt);
        treatmentSelect.value = treatment;
      }
    }

    if (location && locationSelect) {
      locationSelect.value = location;
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll(".open-booking").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.dataset.treatment, trigger.dataset.location);
    });
  });

  if (closeBookingBtn) closeBookingBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("booking-name").value.trim();
      const loc = locationSelect.value;
      const treat = treatmentSelect.value;
      const date = dateInput.value;
      const notes = document.getElementById("booking-notes").value.trim();

      const msg = [
        `Hello MED YU MED, I would like to book an appointment.`,
        `Name: ${name}`,
        `Location: ${loc}`,
        `Treatment: ${treat}`,
        `Preferred Date: ${date}`,
        notes ? `Notes: ${notes}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      const waUrl = `https://wa.me/971521845011?text=${encodeURIComponent(msg)}`;
      if (whatsappDirectLink) whatsappDirectLink.href = waUrl;

      bookingForm.hidden = true;
      if (bookingSuccess) bookingSuccess.hidden = false;
    });
  }

  // 7. Gallery Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeLightboxBtn = document.getElementById("close-lightbox");

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      const img = item.querySelector("img");
      const cap = item.querySelector("figcaption");
      if (!img || !lightbox) return;

      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = cap ? cap.textContent : img.alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    });
  });

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  if (closeLightboxBtn) closeLightboxBtn.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeLightbox();
    }
  });
})();
