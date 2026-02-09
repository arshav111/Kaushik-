const CORRECT_PIN = '0902';
const STORAGE_KEY = 'kaushik_unlocked';

const isMobile = () => window.innerWidth <= 768;
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initBackgroundLayers() {
  if (prefersReducedMotion()) return;
  const bg = document.createElement('div');
  bg.className = 'bg-layers';
  bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = `
    <div class="bg-gradient-orbs">
      <div class="bg-orb bg-orb-1"></div>
      <div class="bg-orb bg-orb-2"></div>
      <div class="bg-orb bg-orb-3"></div>
    </div>
    <div class="bg-bokeh">
      <span class="bokeh-dot bokeh-1"></span>
      <span class="bokeh-dot bokeh-2"></span>
      <span class="bokeh-dot bokeh-3"></span>
      <span class="bokeh-dot bokeh-4"></span>
      <span class="bokeh-dot bokeh-5"></span>
    </div>
  `;
  document.body.insertBefore(bg, document.body.firstChild);
}

function initPageFloaters() {
  if (prefersReducedMotion()) return;
  const wrap = document.createElement('div');
  wrap.className = 'page-floaters';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `
    <span class="page-float pf-cake">🎂</span>
    <span class="page-float pf-candle">🕯️</span>
    <span class="page-float pf-cat">🐱</span>
    <span class="page-float pf-cricket">🏏</span>
    <span class="page-float pf-balloon">🎈</span>
    <span class="page-float pf-star">✨</span>
    <span class="page-float pf-camera">📷</span>
    <span class="page-float pf-flower">🌸</span>
    <span class="page-float pf-heart">💫</span>
  `;
  const dust = document.querySelector('.dust-overlay');
  document.body.insertBefore(wrap, dust ? dust.nextSibling : document.body.firstChild);
}

function initParallax() {
  if (prefersReducedMotion() || isMobile()) return;
  const layer = document.querySelector('.bg-gradient-orbs');
  if (!layer) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY * 0.15;
      layer.style.transform = `translate3d(0, ${y}px, 0)`;
      ticking = false;
    });
  }, { passive: true });
}

function showAuthOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'auth-overlay';
  overlay.id = 'authOverlay';
  const reducedMotion = prefersReducedMotion();
  const anims = `
    <div class="auth-bg" style="background-image: url('images/photo17.jpeg')"></div>
    <div class="auth-animations" ${reducedMotion ? 'data-static=""' : ''}>
      <div class="auth-orbs">
        <span class="auth-orb auth-orb-1"></span>
        <span class="auth-orb auth-orb-2"></span>
        <span class="auth-orb auth-orb-3"></span>
      </div>
      <div class="auth-dust"></div>
      <div class="auth-bokeh">
        <span class="auth-bokeh-dot ab1"></span>
        <span class="auth-bokeh-dot ab2"></span>
        <span class="auth-bokeh-dot ab3"></span>
        <span class="auth-bokeh-dot ab4"></span>
        <span class="auth-bokeh-dot ab5"></span>
      </div>
      <div class="auth-leaves">
        <span class="leaf l1">✦</span>
        <span class="leaf l2">❋</span>
        <span class="leaf l3">✿</span>
        <span class="leaf l4">❀</span>
        <span class="leaf l5">✤</span>
        <span class="leaf l6">✧</span>
      </div>
      <div class="auth-fun-icons">
        <span class="fun-icon fi-cake" aria-hidden="true">🎂</span>
        <span class="fun-icon fi-candle" aria-hidden="true">🕯️</span>
        <span class="fun-icon fi-cat" aria-hidden="true">🐱</span>
        <span class="fun-icon fi-cricket" aria-hidden="true">🏏</span>
        <span class="fun-icon fi-balloon" aria-hidden="true">🎈</span>
        <span class="fun-icon fi-star" aria-hidden="true">✨</span>
        <span class="fun-icon fi-camera" aria-hidden="true">📷</span>
        <span class="fun-icon fi-flower" aria-hidden="true">🌸</span>
      </div>
    </div>
    <div class="auth-cursor-glow" id="authCursorGlow" aria-hidden="true"></div>
    <div class="auth-pulse"></div>
  `;
  overlay.innerHTML = anims + `
    <div class="auth-box">
      <p class="auth-title">🔒 For Kaushik</p>
      <p class="auth-subtitle">Enter the magic number to unlock</p>
      <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" class="auth-input" id="authPin" placeholder="••••" autocomplete="off" />
      <p class="auth-error" id="authError" aria-live="polite"></p>
      <button type="button" class="auth-btn" id="authBtn">Unlock</button>
    </div>
  `;
  document.body.appendChild(overlay);

  if (!reducedMotion && !isMobile()) {
    const glow = document.getElementById('authCursorGlow');
    if (glow) {
      overlay.addEventListener('mousemove', (e) => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
      });
    }
  }

  const input = document.getElementById('authPin');
  const btn = document.getElementById('authBtn');
  const err = document.getElementById('authError');

  const unlock = () => {
    const val = (input.value || '').trim();
    if (val !== CORRECT_PIN) {
      err.textContent = 'Wrong PIN. Try again.';
      input.value = '';
      input.focus();
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, 'true');
    overlay.classList.add('auth-unlocking');
    setTimeout(() => overlay.remove(), 400);
  };

  btn.addEventListener('click', unlock);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') unlock();
  });
  input.focus();
}

document.addEventListener("DOMContentLoaded", () => {
  // 0. Background layers (gradient orbs, bokeh, parallax) + page floaters on all pages
  initBackgroundLayers();
  initPageFloaters();
  initParallax();

  // 0b. Auth gate - show lock overlay if not unlocked (blocks view until PIN entered)
  if (sessionStorage.getItem(STORAGE_KEY) !== 'true') {
    showAuthOverlay();
  }

  // 1. Mobile Menu Toggle
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('.nav-links');
  
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      nav.classList.toggle('active');
      menuBtn.classList.toggle('open');
    });
  }

  // 2. Active Nav State - highlight current page
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === currentPath) link.classList.add('active');
  });

  // 3. Modal Logic (for Gallery) - click polaroid to view full image
  const modal = document.getElementById("imageModal");
  const modalImg = document.getElementById("modalImage");
  const modalClose = document.querySelector(".modal-close");
  
  if (modal && modalImg) {
    document.querySelectorAll('.polaroid-photo img[data-full]').forEach(img => {
      img.style.cursor = 'pointer';
      img.addEventListener('click', () => {
        modal.style.display = 'flex';
        modalImg.src = img.dataset.full || img.src;
        modalImg.alt = img.alt;
        document.body.style.overflow = 'hidden';
      });
    });
    
    const closeModal = () => {
      modal.style.display = 'none';
      document.body.style.overflow = '';
    };
    
    if (modalClose) modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }

  // 4. Timeline UX: Fade-in on Scroll
  const observerOptions = { threshold: 0.1 };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  document.querySelectorAll('.timeline-item').forEach(item => {
    item.style.opacity = "0";
    item.style.transform = "translateY(20px)";
    item.style.transition = "all 0.6s ease-out";
    observer.observe(item);
  });

  // 5. Staggered Gallery Fade-in
  document.querySelectorAll('.gallery-item').forEach((item, i) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(24px)';
    item.style.transition = `all 0.5s ease ${i * 0.05}s`;
    const galObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = e.target.classList.contains('tilt-right') ? 'translateY(0) rotate(3deg)' : 
            e.target.classList.contains('tilt-left') ? 'translateY(0) rotate(-4deg)' : 'translateY(0) rotate(-2deg)';
        }
      });
    }, { threshold: 0.1 });
    galObs.observe(item);
  });

  // 6. Confetti on Primary CTA click (home page)
  const btnPrimary = document.querySelector('.btn-primary');
  if (btnPrimary) {
    btnPrimary.addEventListener('click', (e) => {
      if (!btnPrimary.dataset.confettiDone) {
        e.preventDefault();
        burstConfetti();
        btnPrimary.dataset.confettiDone = 'true';
        btnPrimary.textContent = 'Loading the Kaushik... ✨';
        setTimeout(() => { window.location.href = btnPrimary.href; }, 1200);
      }
    });
  }

  // 7. Polaroid wiggle on hover (subtle funny)
  document.querySelectorAll('.polaroid').forEach(p => {
    p.addEventListener('mouseenter', () => p.classList.add('wiggle'));
    p.addEventListener('animationend', () => p.classList.remove('wiggle'));
  });

  // 8. Footer message rotator (funny cycling)
  const rotator = document.querySelector('.footer-rotator');
  if (rotator) {
    const messages = [
      rotator.textContent,
      'Made with love and probably too much coffee ☕',
      'No Kaushiks were harmed in the making 🎬',
      'Crafted at 2 AM because that\'s when feelings hit different 🌙',
      'Proudly Kaushik-approved (probably) ✓',
    ].filter((v, i, a) => a.indexOf(v) === i);
    let idx = 0;
    rotator.style.cursor = 'pointer';
    rotator.title = 'Click for more wisdom';
    rotator.addEventListener('click', () => {
      idx = (idx + 1) % messages.length;
      rotator.style.opacity = '0';
      setTimeout(() => {
        rotator.textContent = messages[idx];
        rotator.style.opacity = '1';
      }, 200);
    });
  }

  // 9. Scroll-to-top button (appears on scroll)
  const scrollBtn = document.createElement('button');
  scrollBtn.className = 'scroll-top';
  scrollBtn.innerHTML = '↑';
  scrollBtn.setAttribute('aria-label', 'Back to top');
  scrollBtn.title = 'You scrolled all this way for Kaushik. Respect. 👏';
  document.body.appendChild(scrollBtn);
  window.addEventListener('scroll', () => {
    scrollBtn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
});

// Confetti burst helper (fewer on mobile for performance)
function burstConfetti() {
  const count = isMobile() ? 25 : 50;
  const colors = ['#7a3e2c', '#b77452', '#f5e8d8', '#7a5b3a'];
  for (let i = 0; i < count; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.animationDelay = Math.random() * 0.5 + 's';
    c.style.background = colors[Math.floor(Math.random() * colors.length)];
    c.style.setProperty('--tx', (Math.random() - 0.5) * 200 + 'px');
    c.style.setProperty('--ty', -Math.random() * 150 - 80 + 'px');
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 2500);
  }
}
