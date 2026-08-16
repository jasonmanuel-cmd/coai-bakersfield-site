/* ════════════════════════════════════════════════════════════════
   COAI — main.js
   Navigation active state, contact form (mailto delivery),
   scroll helper, simple in-page anchors.
   ════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── Active nav state ─── */
  function setActiveNav() {
    var path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      // exact match for the current page
      if (href === path) a.classList.add('active');
      else a.classList.remove('active');
    });
  }

  /* ─── Mobile nav drawer ─── */
  function mobileNav() {
    var toggle = document.querySelector('.nav-toggle');
    var links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    function setOpen(open) {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggle.textContent = open ? 'CLOSE' : 'MENU';
    }

    toggle.addEventListener('click', function () {
      setOpen(!links.classList.contains('open'));
    });
    // Tapping a destination should close the drawer behind you.
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ─── Smooth scroll for in-page anchors ─── */
  function smoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        if (!href || href === '#' || href.length < 2) return;
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ─── ROI Calculator (only on pages that include it) ─── */
  function roi() {
    var sliders = ['roi-missed', 'roi-job', 'roi-close'];
    if (!document.getElementById(sliders[0])) return;
    var fmt = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
    function update() {
      var missed = +document.getElementById('roi-missed').value;
      var job    = +document.getElementById('roi-job').value;
      var close  = +document.getElementById('roi-close').value / 100;
      document.getElementById('missed-val').textContent = missed;
      document.getElementById('job-val').textContent    = fmt(job);
      document.getElementById('close-val').textContent  = Math.round(close * 100) + '%';
      var monthly = missed * job * close * 4;
      var annual  = monthly * 12;
      document.getElementById('roi-monthly').textContent = fmt(monthly);
      document.getElementById('roi-annual').textContent  = fmt(annual);
      // dynamic step-line fills (loss-aversive formula shown to visitor)
      var m  = document.getElementById('roi-missed-monthly');
      if (m) m.textContent = missed * 4;
      var c  = document.getElementById('roi-close-share');
      if (c) c.textContent = Math.round(close * 100) + '%';
    }
    sliders.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', update);
    });
    update();
  }

  /* ─── Contact form (mailto delivery, no backend) ───
     Builds a pre-filled email addressed to
     chaoticallyorganizedai@gmail.com and opens the visitor's
     mail client. Replace with Formspree/Web3Forms fetch if
     submissions need to be stored in a CRM.
     Supports both legacy #lead-form (with .form-field rows)
     and the new #coai-contact-form (with .form-row rows).
  */
  function contactForm() {
    var form = document.getElementById('lead-form') || document.getElementById('coai-contact-form');
    if (!form) return;

    var isNew = form.id === 'coai-contact-form';

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // clear existing errors
      var errorRowSel = isNew ? '.form-row' : '.form-field';
      form.querySelectorAll(errorRowSel).forEach(function (f) {
        f.classList.remove('error');
      });

      // gather + validate (browser handles the required attributes first)
      function val(name) {
        var el = form.querySelector('[name="' + name + '"]');
        return el ? el.value.trim() : '';
      }

      var name    = val('name');
      var email   = val('email');
      var phone   = val('phone');
      var business = val('business');

      // browser-native required-attribute validation pass
      if (!form.checkValidity || !form.checkValidity()) {
        if (form.reportValidity) form.reportValidity();
        return;
      }

      var lines, subject;
      if (isNew) {
        // contact.html form layout
        var note  = val('note');
        var trade = val('trade');
        var site  = val('site');
        subject = 'COAI Audit Request — ' + name + (business ? ' (' + business + ')' : '');
        lines = [
          'Name:     ' + name,
          'Business: ' + (business || '—'),
          'Email:    ' + email,
          'Phone:    ' + phone,
          'Trade:    ' + (trade || '—'),
          'Site:     ' + (site  || '—'),
          '',
          'Note:',
          note || '—',
          '',
          '---',
          'Sent from coaibakersfield.com/contact.html'
        ];
      } else {
        // legacy lead-form layout (kept for any other page)
        var service = val('service');
        var message = val('message');
        subject = 'New COAI Lead — ' + name + (business ? ' (' + business + ')' : '');
        lines = [
          'Name:    ' + name,
          'Business:' + (business || '—'),
          'Email:   ' + email,
          'Phone:   ' + phone,
          'Service: ' + (service || '—'),
          '',
          'Message:',
          message || '—',
          '',
          '---',
          'Sent from coaibakersfield.com contact form.'
        ];
      }

      var body   = encodeURIComponent(lines.join('\n'));
      var mailto = 'mailto:chaoticallyorganizedai@gmail.com'
                 + '?subject=' + encodeURIComponent(subject)
                 + '&body=' + body;

      window.location.href = mailto;

      form.reset();
    });
  }

  /* ─── Boot ─── */
  document.addEventListener('DOMContentLoaded', function () {
    setActiveNav();
    mobileNav();
    smoothAnchors();
    roi();
    contactForm();
    neuralBg();
  });

  /* ─── Neural-network background canvas ───
     Renders drifting green particles with thin connecting
     lines between nearby nodes — matches the cosmic circuit
     brain in the hero. Respects prefers-reduced-motion.
     Pauses rAF when tab hidden.
  */
  function neuralBg() {
    var canvas = document.getElementById('bg-neural');
    if (!canvas) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    var dpr     = Math.max(1, window.devicePixelRatio || 1);
    var vw      = 0, vh = 0;
    var count   = 0;
    var linkR   = 130;   // max distance for a connecting line
    var mouseR  = 170;   // mouse-proximity radius
    var particles = [];
    var mouse = { x: -9999, y: -9999, active: false };

    var GREEN  = [ 46, 230,  25];
    var GOLD   = [201, 168,  76];
    var SAGE   = [ 90, 200, 120];

    function resize() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width  = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width  = vw + 'px';
      canvas.style.height = vh + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (vw < 600)       { count = 38; linkR = 100; }
      else if (vw < 1024) { count = 60; linkR = 120; }
      else                { count = 84; linkR = 140; }

      build();
    }

    function build() {
      particles = [];
      for (var i = 0; i < count; i++) {
        var roll = Math.random();
        var col = roll < 0.78 ? GREEN : (roll < 0.90 ? SAGE : GOLD);
        particles.push({
          x:  Math.random() * vw,
          y:  Math.random() * vh,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          r:  0.7 + Math.random() * 1.9,
          baseAlpha: 0.25 + Math.random() * 0.55,
          alpha: 0,
          phase: Math.random() * Math.PI * 2,
          speed: 0.012 + Math.random() * 0.018,
          col: col,
          gold: col === GOLD
        });
      }
    }

    function step(t) {
      ctx.clearRect(0, 0, vw, vh);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if      (p.x < -10)       p.x = vw + 10;
        else if (p.x > vw + 10)   p.x = -10;
        if      (p.y < -10)       p.y = vh + 10;
        else if (p.y > vh + 10)   p.y = -10;

        p.alpha = p.baseAlpha * (0.55 + 0.45 * Math.sin(t * p.speed + p.phase));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + p.alpha.toFixed(3) + ')';
        ctx.fill();

        if (p.r > 1.6 || p.gold) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
          var grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.4);
          grad.addColorStop(0, 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + (p.alpha * 0.35).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',0)');
          ctx.fillStyle = grad;
          ctx.fill();
        }
      }

      // connecting lines between nearby particles
      for (var a = 0; a < particles.length; a++) {
        var pa = particles[a];
        for (var b = a + 1; b < particles.length; b++) {
          var pb = particles[b];
          var dx = pa.x - pb.x;
          var dy = pa.y - pb.y;
          var d  = Math.sqrt(dx * dx + dy * dy);
          if (d > linkR) continue;
          var opacity = (1 - d / linkR) * 0.18 * (pa.alpha + pb.alpha) * 0.5;
          if (opacity < 0.01) continue;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.strokeStyle = (pa.gold || pb.gold)
            ? 'rgba(201,168,76,' + opacity.toFixed(3) + ')'
            : 'rgba(46,230,25,' + opacity.toFixed(3) + ')';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      // faint connections toward mouse when nearby
      if (mouse.active) {
        for (var k = 0; k < particles.length; k++) {
          var pk = particles[k];
          var mx = mouse.x - pk.x;
          var my = mouse.y - pk.y;
          var md = Math.sqrt(mx * mx + my * my);
          if (md > mouseR) continue;
          var mo = (1 - md / mouseR) * 0.32;
          ctx.beginPath();
          ctx.moveTo(pk.x, pk.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = 'rgba(46,230,25,' + mo.toFixed(3) + ')';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    var rafId = null;
    function tick(t) {
      step(t);
      rafId = requestAnimationFrame(tick);
    }
    function startLoop() {
      if (rafId == null) rafId = requestAnimationFrame(tick);
    }
    function stopLoop() {
      if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
    }

    function pointerMove(e) {
      var point = e.touches && e.touches[0] ? e.touches[0] : e;
      mouse.x = point.clientX;
      mouse.y = point.clientY;
      mouse.active = true;
    }
    function pointerLeave() { mouse.active = false; }

    var resizeTimer = null;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    }

    resize();
    startLoop();

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('mousemove', pointerMove, { passive: true });
    window.addEventListener('touchmove', pointerMove, { passive: true });
    window.addEventListener('mouseout',  pointerLeave);
    window.addEventListener('blur',      stopLoop);
    window.addEventListener('focus',     startLoop);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopLoop(); else startLoop();
    });
  }

})();
