(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  // Page-load sequence: preloader fades, hero content rises in
  root.classList.add("load");
  window.addEventListener("load", function () {
    setTimeout(function () {
      var p = $("#preloader");
      if (p) { p.classList.add("done"); setTimeout(function () { p.remove(); }, 700); }
      root.classList.replace("load", "ready");
    }, 350);
  });

  // Sticky nav, back-to-top
  var nav = $("#nav"), top = $("#top");
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("solid", y > 50 || !!nav.dataset.solid);
    top.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  top.addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Mobile menu
  var burger = $("#burger"), menu = $("#menu");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
  }
  burger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  $$("#menu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  window.addEventListener("resize", function () { if (window.innerWidth > 1000) setMenu(false); });

  // Hero image crossfade
  var slides = $$("#art .arch img"), i = 0;
  if (slides.length > 1) {
    setInterval(function () {
      slides[i].classList.remove("on");
      i = (i + 1) % slides.length;
      slides[i].classList.add("on");
    }, 4500);
  }

  // Scroll reveal (once)
  var items = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var sibs = en.target.parentNode.children, n = Array.prototype.indexOf.call(sibs, en.target);
          en.target.style.transitionDelay = Math.min(n, 7) * 60 + "ms";
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Product filter tabs
  var tabs = $$(".tab"), cards = $$(".card");
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-selected", "false"); });
      t.classList.add("on");
      t.setAttribute("aria-selected", "true");
      var f = t.dataset.f;
      cards.forEach(function (c) {
        var show = f === "all" || c.dataset.c === f;
        c.classList.toggle("hide", !show);
        c.classList.remove("show");
        if (show) { void c.offsetWidth; c.classList.add("show"); }
      });
    });
  });

  // Add to cart feedback
  var count = 0, badge = $("#count"), cart = $(".cart");
  $$(".add").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.classList.contains("ok")) return;
      b.classList.add("ok");
      b.textContent = "Added";
      badge.textContent = ++count;
      cart.classList.remove("pop");
      void cart.offsetWidth;
      cart.classList.add("pop");
    });
  });

  // Contact / message forms
  $$("form[data-ajax]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = $(".fstat", f);
      s.textContent = "Sending...";
      fetch(f.action, { method: "POST", body: new FormData(f) })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          if (t.trim() !== "OK") throw new Error(t);
          s.textContent = "Your message has been sent. We will contact you shortly. Thank you!";
          f.reset();
        })
        .catch(function () { s.textContent = "Your message could not be sent. Please email or call us."; });
    });
  });

  // Privacy / Terms dialogs
  $$("[data-dlg]").forEach(function (b) {
    b.addEventListener("click", function () { $("#" + b.dataset.dlg).showModal(); });
  });
  $$("[data-close]").forEach(function (b) {
    b.addEventListener("click", function () { b.closest("dialog").close(); });
  });
})();