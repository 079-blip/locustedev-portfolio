/**
 * LOCUSTE DEV STUDIO — Interactions
 * - Header scroll state
 * - Mobile navigation toggle
 * - Smooth in-page navigation
 * - Scroll reveal animations
 * - Contact form mailto handler
 * - Footer year
 */
(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link, .nav-cta');

  // ---------- Header scroll ----------
  function updateHeader() {
    if (!header) return;
    const scrolled = window.scrollY > 10;
    header.classList.toggle('scrolled', scrolled);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // ---------- Mobile nav ----------
  function openMenu() {
    toggle.classList.add('active');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fermer le menu');
    document.body.classList.add('nav-open');
  }

  function closeMenu() {
    toggle.classList.remove('active');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.classList.remove('nav-open');
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      const isOpen = menu.classList.contains('open');
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Close when clicking a nav link
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 860) {
          closeMenu();
        }
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 860) {
          closeMenu();
        }
      }, 100);
    });

    // Close when clicking outside the menu on mobile
    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('open')) return;
      const withinHeader = header.contains(e.target);
      if (!withinHeader) {
        closeMenu();
      }
    });
  }

  // ---------- Smooth anchor focus ----------
  // Ensure anchored sections are focusable for accessibility when jumped to
  document.querySelectorAll('section[id]').forEach(function (section) {
    if (!section.hasAttribute('tabindex')) {
      section.setAttribute('tabindex', '-1');
    }
  });

  // ---------- Reveal on scroll ----------
  const revealTargets = document.querySelectorAll(
    '.service-card, .project-card, .about-visual, .about-content, .skill-category, .contact-info, .contact-form-wrap, .stat'
  );

  revealTargets.forEach(function (el) {
    el.classList.add('reveal');
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback: show everything
    revealTargets.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // ---------- Contact form (Web3Forms, envoi direct) ----------
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');

  if (form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const defaultBtnHTML = submitBtn ? submitBtn.innerHTML : '';

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const subjectInput = document.getElementById('subject');
      const messageInput = document.getElementById('message');

      const name = (nameInput.value || '').trim();
      const email = (emailInput.value || '').trim();
      const message = (messageInput.value || '').trim();

      if (!name || !email || !message) {
        showFeedback('Veuillez remplir tous les champs obligatoires (nom, email et message).', true);
        return;
      }

      if (!emailRegex.test(email)) {
        showFeedback('Veuillez saisir une adresse email valide (exemple : nom@domaine.com).', true);
        if (emailInput && typeof emailInput.focus === 'function') emailInput.focus();
        return;
      }

      // Sujet par défaut si le champ est laissé vide
      if (subjectInput && !(subjectInput.value || '').trim()) {
        subjectInput.value = 'Nouveau message depuis le portfolio';
      }

      const formData = new FormData(form);

      // Protection anti-robot (honeypot)
      if (formData.get('botcheck')) {
        return;
      }

      formData.set('name', name);
      formData.set('email', email);
      formData.set('message', message);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Envoi en cours…';
      }
      showFeedback('Envoi de votre message en cours…', false);

      try {
        const response = await fetch(form.action || 'https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' }
        });

        const data = await response.json();

        if (response.ok && data.success) {
          showFeedback('Merci ! Votre message a bien été envoyé. Je vous répondrai rapidement.', false);
          form.reset();
        } else {
          const apiMsg = data && data.message ? data.message : '';
          showFeedback(
            apiMsg
              ? 'Envoi impossible : ' + apiMsg
              : 'Une erreur est survenue. Réessayez ou écrivez-moi directement à locuste.studio@outlook.com.',
            true
          );
        }
      } catch (err) {
        showFeedback(
          'Connexion impossible. Vérifiez votre connexion internet ou écrivez-moi à locuste.studio@outlook.com.',
          true
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = defaultBtnHTML;
        }
      }
    });
  }

  function showFeedback(text, isError) {
    if (!feedback) return;
    feedback.textContent = text;
    feedback.className = 'form-feedback ' + (isError ? 'is-error' : 'is-success');
  }

  // ---------- Footer year ----------
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();