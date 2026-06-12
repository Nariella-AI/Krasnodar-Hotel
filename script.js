(function () {
  "use strict";

  var header = document.getElementById("header");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var navOverlay = document.getElementById("nav-overlay");
  var navLinks = document.querySelectorAll(".nav__link");
  var backToTop = document.getElementById("back-to-top");
  var contactForm = document.getElementById("contact-form");
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxPrev = document.getElementById("lightbox-prev");
  var lightboxNext = document.getElementById("lightbox-next");
  var galleryItems = document.querySelectorAll(".gallery__item");

  var sections = [
    { id: "concept", el: document.getElementById("concept") },
    { id: "relevance", el: document.getElementById("relevance") },
    { id: "map-room", el: document.getElementById("map-room") },
    { id: "gallery", el: document.getElementById("gallery") },
    { id: "benefits", el: document.getElementById("benefits") },
    { id: "contacts", el: document.getElementById("contacts") }
  ];

  if (!header || !burger || !nav || !navOverlay || !backToTop || !contactForm || !lightbox || !lightboxImg) {
    return;
  }

  var galleryData = [];
  var currentGalleryIndex = 0;

  galleryItems.forEach(function (item) {
    var img = item.querySelector("img");
    if (!img) {
      return;
    }
    var caption = item.querySelector(".gallery__caption");
    galleryData.push({
      src: img.getAttribute("src"),
      alt: img.getAttribute("alt") || "",
      caption: caption ? caption.textContent : ""
    });
  });

  function isLightboxOpen() {
    return lightbox.classList.contains("lightbox--open");
  }

  /* ---- Sticky header ---- */

  function handleScroll() {
    var scrollY = window.scrollY;

    if (scrollY > 60) {
      header.classList.add("header--scrolled");
    } else {
      header.classList.remove("header--scrolled");
    }

    if (scrollY > 600) {
      backToTop.classList.add("back-to-top--visible");
      backToTop.removeAttribute("hidden");
    } else {
      backToTop.classList.remove("back-to-top--visible");
      backToTop.setAttribute("hidden", "");
    }

    updateActiveNav();
  }

  /* ---- Active nav on scroll ---- */

  function updateActiveNav() {
    var scrollPos = window.scrollY + header.offsetHeight + 100;
    var activeId = "";

    for (var i = sections.length - 1; i >= 0; i--) {
      var section = sections[i];
      if (section.el && section.el.offsetTop <= scrollPos) {
        activeId = section.id;
        break;
      }
    }

    navLinks.forEach(function (link) {
      var sectionId = link.getAttribute("data-section");
      if (sectionId === activeId) {
        link.classList.add("nav__link--active");
      } else {
        link.classList.remove("nav__link--active");
      }
    });
  }

  /* ---- Smooth scroll ---- */

  function smoothScrollTo(target) {
    var el = document.querySelector(target);
    if (!el) return;

    var top = el.getBoundingClientRect().top + window.scrollY - header.offsetHeight;

    window.scrollTo({
      top: top,
      behavior: "smooth"
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var href = this.getAttribute("href");
      if (href === "#" || href.length < 2) return;

      e.preventDefault();
      smoothScrollTo(href);
      closeMobileMenu();
    });
  });

  /* ---- Mobile menu ---- */

  function openMobileMenu() {
    nav.classList.add("nav--open");
    navOverlay.classList.add("nav-overlay--visible");
    burger.classList.add("burger--active");
    burger.setAttribute("aria-expanded", "true");
    navOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeMobileMenu() {
    nav.classList.remove("nav--open");
    navOverlay.classList.remove("nav-overlay--visible");
    burger.classList.remove("burger--active");
    burger.setAttribute("aria-expanded", "false");
    navOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function toggleMobileMenu() {
    if (nav.classList.contains("nav--open")) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }

  burger.addEventListener("click", toggleMobileMenu);
  navOverlay.addEventListener("click", closeMobileMenu);

  window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {
      closeMobileMenu();
    }
  });

  /* ---- Back to top ---- */

  backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---- IntersectionObserver reveal ---- */

  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal--visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  document.querySelectorAll(".reveal").forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ---- Lightbox ---- */

  function openLightbox(index) {
    var item = galleryData[index];
    if (!item || !item.src) {
      return;
    }

    currentGalleryIndex = index;
    lightboxImg.setAttribute("src", item.src);
    lightboxImg.setAttribute("alt", item.alt);
    lightboxCaption.textContent = item.caption;

    lightbox.removeAttribute("hidden");
    requestAnimationFrame(function () {
      lightbox.classList.add("lightbox--open");
    });

    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("lightbox--open");

    setTimeout(function () {
      lightbox.setAttribute("hidden", "");
      lightboxImg.removeAttribute("src");
      lightboxImg.removeAttribute("alt");
      document.body.style.overflow = "";
    }, 350);
  }

  function showPrevImage() {
    currentGalleryIndex = (currentGalleryIndex - 1 + galleryData.length) % galleryData.length;
    var item = galleryData[currentGalleryIndex];
    lightboxImg.setAttribute("src", item.src);
    lightboxImg.setAttribute("alt", item.alt);
    lightboxCaption.textContent = item.caption;
  }

  function showNextImage() {
    currentGalleryIndex = (currentGalleryIndex + 1) % galleryData.length;
    var item = galleryData[currentGalleryIndex];
    lightboxImg.setAttribute("src", item.src);
    lightboxImg.setAttribute("alt", item.alt);
    lightboxCaption.textContent = item.caption;
  }

  galleryItems.forEach(function (item) {
    item.addEventListener("click", function () {
      var index = parseInt(this.getAttribute("data-index"), 10);
      if (!isNaN(index) && galleryData[index]) {
        openLightbox(index);
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", showPrevImage);
  }
  if (lightboxNext) {
    lightboxNext.addEventListener("click", showNextImage);
  }

  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!isLightboxOpen()) {
      return;
    }

    if (e.key === "Escape") {
      closeLightbox();
    } else if (e.key === "ArrowLeft") {
      showPrevImage();
    } else if (e.key === "ArrowRight") {
      showNextImage();
    }
  });

  /* ---- Form validation ---- */

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePhone(phone) {
    var digits = phone.replace(/\D/g, "");
    return digits.length >= 10;
  }

  function showError(fieldId, message) {
    var input = document.getElementById(fieldId);
    var errorEl = document.getElementById(fieldId + "-error");
    input.classList.add("error");
    errorEl.textContent = message;
  }

  function clearError(fieldId) {
    var input = document.getElementById(fieldId);
    var errorEl = document.getElementById(fieldId + "-error");
    input.classList.remove("error");
    errorEl.textContent = "";
  }

  function validateForm() {
    var isValid = true;
    var name = document.getElementById("name").value.trim();
    var company = document.getElementById("company").value.trim();
    var phone = document.getElementById("phone").value.trim();
    var email = document.getElementById("email").value.trim();

    ["name", "company", "phone", "email"].forEach(clearError);

    if (!name) {
      showError("name", "Укажите ваше имя");
      isValid = false;
    }

    if (!company) {
      showError("company", "Укажите компанию или объект");
      isValid = false;
    }

    if (!phone) {
      showError("phone", "Укажите телефон");
      isValid = false;
    } else if (!validatePhone(phone)) {
      showError("phone", "Введите корректный номер телефона");
      isValid = false;
    }

    if (!email) {
      showError("email", "Укажите e-mail");
      isValid = false;
    } else if (!validateEmail(email)) {
      showError("email", "Введите корректный e-mail");
      isValid = false;
    }

    return isValid;
  }

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    var successEl = document.getElementById("form-success");
    successEl.hidden = true;

    if (!validateForm()) return;

    successEl.hidden = false;
    contactForm.reset();

    successEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  ["name", "company", "phone", "email"].forEach(function (fieldId) {
    var input = document.getElementById(fieldId);
    input.addEventListener("input", function () {
      if (this.classList.contains("error")) {
        clearError(fieldId);
      }
    });
  });

  /* ---- Init ---- */

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();
})();
