/**
 * hero.js — Hero section interactions
 * 1. Role title rotation (updated domain list)
 * 2. Circuit-trace canvas background
 * 3. Scroll indicator fade-out
 * 4. 3D parallax — IMAGE ONLY (text and nav stay stable)
 */

(function () {
  'use strict';

  /* ── 1. ROLE ROTATION ─────────────────────────────────── */
  /* Updated list per requirements — no "Production SDK Architecture" */
  const ROLES = [
    'Embedded Systems',
    'Robotics & ROS',
    'Connected Appliances',
    'AI-Agentic Workflows',
    'Systems Architect & Designer'
  ];

  let roleIndex = 0;
  const roleDynamic = document.getElementById('hero-role-dynamic');

  function rotateRole() {
    if (!roleDynamic) return;
    roleDynamic.classList.add('is-switching');

    setTimeout(() => {
      roleIndex = (roleIndex + 1) % ROLES.length;
      roleDynamic.textContent = ROLES[roleIndex];
      roleDynamic.classList.remove('is-switching');
    }, 400);
  }

  if (roleDynamic) {
    setInterval(rotateRole, 3000);
  }


  /* ── 3. SCROLL INDICATOR FADE ─────────────────────────── */
  const scrollIndicator = document.querySelector('.hero-scroll-indicator');
  if (scrollIndicator) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY || window.pageYOffset;
      if (scrollY > 120) {
        scrollIndicator.style.opacity = '0';
        scrollIndicator.style.pointerEvents = 'none';
      } else {
        scrollIndicator.style.opacity = '1';
        scrollIndicator.style.pointerEvents = 'auto';
      }
    }, { passive: true });
  }

  /* ── 4. 3D PARALLAX — IMAGE ONLY ──────────────────────── */
  /* CRITICAL FIX: The parallax effect is constrained to the
     photo frame ONLY. Text content (.hero-content) and nav
     are never transformed, so they remain perfectly stable
     while the image tilts subtly toward the cursor. */
  const hero = document.getElementById('hero');
  const photoFrame = document.querySelector('.hero-photo-frame');

  if (hero && photoFrame) {
    hero.addEventListener('mousemove', (e) => {
      // Disabled on mobile — touch devices don't need this
      if (window.innerWidth < 768) return;

      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;

      // Subtle tilt — max ±5deg so it doesn't feel erratic
      const rotX = ((y - cy) / cy) * -5;
      const rotY = ((x - cx) / cx) * 5;

      photoFrame.style.transform =
        'perspective(1000px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg)';
    });

    hero.addEventListener('mouseleave', () => {
      // Smooth spring-back to neutral
      photoFrame.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
      photoFrame.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
      setTimeout(() => {
        photoFrame.style.transition = '';
      }, 600);
    });
  }

})();
