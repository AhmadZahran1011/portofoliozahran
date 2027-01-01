/* =========================================================
   SITE.JS — Interaktivitas & Animasi Bersama (Semua Halaman)
   Ahmad Zahran · Tema Biru & Putih
========================================================= */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Page Loader ---------- */
  function initLoader() {
    if (document.getElementById('az-loader')) return;
    const loader = document.createElement('div');
    loader.id = 'az-loader';
    loader.setAttribute('aria-hidden', 'true');
    loader.innerHTML =
      '<div class="az-loader-ring"></div>' +
      '<div class="az-loader-text"><span>A</span><span>H</span><span>M</span><span>A</span><span>D</span>&nbsp;<span>Z</span><span>A</span><span>H</span><span>R</span><span>A</span><span>N</span></div>';
    document.body.prepend(loader);

    const hide = () => {
      loader.classList.add('hide');
      setTimeout(() => loader.remove(), 650);
    };
    if (document.readyState === 'complete') {
      setTimeout(hide, 180);
    } else {
      window.addEventListener('load', () => setTimeout(hide, 220), { once: true });
      setTimeout(hide, 1400); // fallback aman
    }
  }

  /* ---------- 2. Scroll Progress & Back-to-Top ---------- */
  function initScrollUI() {
    const bar = document.createElement('div');
    bar.id = 'az-progress';
    document.body.appendChild(bar);

    const topBtn = document.createElement('button');
    topBtn.id = 'az-top';
    topBtn.type = 'button';
    topBtn.setAttribute('aria-label', 'Kembali ke atas');
    topBtn.innerHTML =
      '<svg width="60" height="60" viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" stroke-dasharray="163.36" stroke-dashoffset="163.36"></circle></svg>' +
      '<span aria-hidden="true">↑</span>';
    document.body.appendChild(topBtn);

    const circle = topBtn.querySelector('circle');
    const circumference = 2 * Math.PI * 26;
    const navbar = document.querySelector('.navbar.sticky-top');
    const pills = document.querySelector('.laporan-nav-pills');

    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    });

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docH > 0 ? Math.min(1, Math.max(0, scrollTop / docH)) : 0;

        bar.style.width = (ratio * 100).toFixed(2) + '%';
        if (circle) circle.style.strokeDashoffset = (circumference * (1 - ratio)).toFixed(2);

        if (scrollTop > 280) topBtn.classList.add('show');
        else topBtn.classList.remove('show');

        if (navbar) {
          if (scrollTop > 30) navbar.classList.add('az-scrolled');
          else navbar.classList.remove('az-scrolled');
        }
        if (pills) {
          if (scrollTop > 420) pills.classList.add('az-stuck');
          else pills.classList.remove('az-stuck');
        }
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 3. Scroll Reveal (IntersectionObserver) ---------- */
  function initReveal() {
    const autoSelectors = [
      '.step-card',
      '.qa-box',
      '.kesimpulan-box',
      '.tujuan-item',
      '.timeline-item',
      '.az-card-anim',
      '.az-section-head',
      '.az-stat-card',
      '.portfolio-item',
      '.laporan-card-col'
    ];
    const nodes = document.querySelectorAll('.az-reveal, ' + autoSelectors.join(', '));
    if (!nodes.length) return;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      nodes.forEach(el => el.classList.add('az-in'));
      return;
    }

    nodes.forEach((el, idx) => {
      if (!el.classList.contains('az-reveal')) {
        el.classList.add('az-reveal');
      }
      // Stagger halus untuk grid card
      if (el.matches('.portfolio-item, .laporan-card-col, .az-stat-card')) {
        el.style.transitionDelay = ((idx % 3) * 80) + 'ms';
      }
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('az-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    nodes.forEach(el => io.observe(el));
  }

  /* ---------- 4. Ripple Effect pada Tombol ---------- */
  function initRipple() {
    if (prefersReduced) return;
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn, .az-back-chip');
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'az-ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 680);
    });
  }

  /* ---------- 5. Image Lightbox (Klik gambar di laporan & galeri) ---------- */
  function initLightbox() {
    const imgs = document.querySelectorAll('.report-body figure img, .az-lightbox-img');
    if (!imgs.length) return;

    const lb = document.createElement('div');
    lb.id = 'az-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML =
      '<button type="button" class="az-lb-close" aria-label="Tutup">&times;</button>' +
      '<img src="" alt="">' +
      '<div class="az-lb-cap"></div>';
    document.body.appendChild(lb);

    const lbImg = lb.querySelector('img');
    const lbCap = lb.querySelector('.az-lb-cap');
    const closeLb = () => lb.classList.remove('open');

    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.classList.contains('az-lb-close')) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('open')) closeLb();
    });

    imgs.forEach((img) => {
      img.classList.add('az-zoomable');
      img.title = img.title || 'Klik untuk memperbesar gambar';
      img.addEventListener('click', () => {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        const fig = img.closest('figure');
        const cap = fig ? fig.querySelector('figcaption') : null;
        lbCap.textContent = cap ? cap.textContent : (img.alt || '');
        lb.classList.add('open');
      });
    });
  }

  /* ---------- 6. Toast Helper ---------- */
  function showToast(msg) {
    let toast = document.getElementById('az-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'az-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  window.azToast = showToast;

  /* ---------- 7. Peningkatan Khusus Halaman Laporan ---------- */
  function initReportEnhancements() {
    const hero = document.querySelector('.laporan-hero');
    const reportBody = document.querySelector('.report-body');
    if (!hero || !reportBody) return;

    // Tambah dekorasi blob mengambang di hero
    if (!prefersReduced) {
      const b1 = document.createElement('span');
      b1.className = 'az-blob';
      b1.style.cssText = 'width:320px;height:320px;left:-90px;bottom:-110px;animation-delay:-3s;';
      const b2 = document.createElement('span');
      b2.className = 'az-blob';
      b2.style.cssText = 'width:180px;height:180px;left:18%;top:12%;animation-delay:-6s;';
      hero.append(b1, b2);
    }

    // Estimasi waktu baca di cover
    const cover = hero.querySelector('.laporan-cover');
    if (cover && !cover.querySelector('.az-readtime')) {
      const words = (reportBody.innerText || '').trim().split(/\s+/).length;
      const mins = Math.max(2, Math.round(words / 200));
      const badge = document.createElement('div');
      badge.className = 'az-readtime';
      badge.innerHTML = '⏱️ Estimasi baca: <strong>' + mins + ' menit</strong> · Klik gambar untuk zoom';
      const hr = cover.querySelector('hr');
      if (hr) cover.insertBefore(badge, hr);
      else cover.appendChild(badge);
    }

    // Pastikan ada tombol kembali ke Portofolio di navbar pada laprak5-10
    const navUl = document.querySelector('.navbar .navbar-nav');
    if (navUl && !document.querySelector('.navbar a[href="portofolio.html"]')) {
      const li = document.createElement('li');
      li.className = 'nav-item d-flex align-items-center';
      li.innerHTML = '<a class="az-back-chip" href="portofolio.html">← Portofolio</a>';
      navUl.appendChild(li);
    }

    // Toast saat tombol salin kode diklik
    document.querySelectorAll('.copy-code-btn').forEach((btn) => {
      btn.addEventListener('click', () => showToast('Kode berhasil disalin ke clipboard ✓'));
    });
  }

  /* ---------- 8. Animated Counters ---------- */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const run = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      if (isNaN(target)) return;
      if (prefersReduced) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 1200;
      const start = performance.now();
      function frame(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    };

    if (!('IntersectionObserver' in window)) {
      counters.forEach(run);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    counters.forEach(el => io.observe(el));
  }

  /* ---------- 9. Typing Effect (Hero) ---------- */
  function initTyping() {
    const el = document.querySelector('[data-typing]');
    if (!el) return;
    const words = el.getAttribute('data-typing').split('|').map(s => s.trim()).filter(Boolean);
    if (!words.length) return;
    if (prefersReduced) {
      el.textContent = words[0];
      return;
    }

    let wi = 0, ci = 0, deleting = false;
    function tick() {
      const word = words[wi];
      if (!deleting) {
        el.textContent = word.slice(0, ++ci);
        if (ci === word.length) {
          deleting = true;
          return setTimeout(tick, 1800);
        }
      } else {
        el.textContent = word.slice(0, --ci);
        if (ci === 0) {
          deleting = false;
          wi = (wi + 1) % words.length;
          return setTimeout(tick, 350);
        }
      }
      setTimeout(tick, deleting ? 45 : 85);
    }
    tick();
  }

  /* ---------- 10. 3D Tilt halus pada kartu ---------- */
  function initTilt() {
    if (prefersReduced || window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('.az-tilt').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          'perspective(900px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateY(-6px)';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- 11. Skill Bars Animation ---------- */
  function initSkillBars() {
    const bars = document.querySelectorAll('.az-skill-fill[data-width]');
    if (!bars.length) return;
    const fill = (el) => { el.style.width = el.getAttribute('data-width'); };
    if (prefersReduced || !('IntersectionObserver' in window)) {
      bars.forEach(fill);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fill(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    bars.forEach(b => io.observe(b));
  }

  /* ---------- 12. Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initScrollUI();
    initReportEnhancements();
    initReveal();
    initRipple();
    initLightbox();
    initCounters();
    initTyping();
    initTilt();
    initSkillBars();
  });
})();
