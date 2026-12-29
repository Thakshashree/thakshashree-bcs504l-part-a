/* ============================================================
   BCSL504 Web Technology Lab - Assignment 1
   Multi-page Resume & Bio-data Website
   Author: Thakshashree S C (4PM24CS164)
   File: js/app.js
   Description: Handles Dark/Light Mode, Mobile Hamburger Menu,
                Typing Effect, Animated Skill Progress Bars,
                and Contact Form Validation.
   ============================================================ */

/* ---------- 1. Apply Saved Theme Immediately (Prevents Flicker) ---------- */
(function applySavedTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
  }
})();

/* ---------- 2. Wait for Page DOM to Load ---------- */
document.addEventListener('DOMContentLoaded', () => {
  setupThemeToggle();
  setupMobileMenu();
  setupNavbarScrollShadow();
  setupTypingEffect();
  setupSkillBars();
  setupContactFormValidation();
});

/* ---------- 3. Dark Mode / Light Mode Toggle ---------- */
function setupThemeToggle() {
  const toggleBtn = document.getElementById('themeToggle');
  if (!toggleBtn) return;

  // Update button accessibility label based on current mode
  const updateLabel = () => {
    const isDark = document.body.classList.contains('dark-mode');
    toggleBtn.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
    toggleBtn.setAttribute(
      'title',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
  };

  updateLabel();

  toggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');

    // Save preference in localStorage so it persists across all 6 pages
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateLabel();
  });
}

/* ---------- 4. Mobile Hamburger Menu ---------- */
function setupMobileMenu() {
  const hamburger = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');
  if (!hamburger || !navMenu) return;

  const closeMenu = () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu when a navigation link is clicked
  navMenu.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu when clicking outside the navbar
  document.addEventListener('click', (event) => {
    const clickedInsideNav =
      navMenu.contains(event.target) || hamburger.contains(event.target);
    if (!clickedInsideNav && navMenu.classList.contains('open')) {
      closeMenu();
    }
  });

  // Reset mobile menu if screen is resized back to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) {
      closeMenu();
    }
  });
}

/* ---------- 5. Subtle Navbar Shadow on Scroll ---------- */
function setupNavbarScrollShadow() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 12) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/* ---------- 6. Typing Effect on Home Page ---------- */
function setupTypingEffect() {
  const typingElement = document.getElementById('typingText');
  if (!typingElement) return;

  // Phrases cycled in the hero subtitle
  const phrases = [
    'Computer Science Student',
    '5th Sem CSE at PESITM',
    'Web Development Enthusiast',
    'Java & Python Programmer',
    'Problem Solver & Learner'
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const typeSpeed = 95;
  const deleteSpeed = 50;
  const pauseAfterType = 1600;
  const pauseAfterDelete = 350;

  function typeLoop() {
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      // Remove one character at a time
      typingElement.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
    } else {
      // Add one character at a time
      typingElement.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? deleteSpeed : typeSpeed;

    // Finished typing full phrase -> pause then start deleting
    if (!isDeleting && charIndex === currentPhrase.length) {
      isDeleting = true;
      delay = pauseAfterType;
    }
    // Finished deleting -> move to next phrase
    else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = pauseAfterDelete;
    }

    setTimeout(typeLoop, delay);
  }

  typeLoop();
}

/* ---------- 7. Animated Skill Progress Bars (skills.html) ---------- */
function setupSkillBars() {
  const progressBars = document.querySelectorAll('.progress-fill');
  if (progressBars.length === 0) return;

  const animateBar = (bar) => {
    if (bar.dataset.animated === 'true') return;
    bar.dataset.animated = 'true';

    const targetPercent = parseInt(bar.dataset.percent, 10) || 0;
    bar.style.width = targetPercent + '%';

    // Animate the percentage label alongside the bar
    const card = bar.closest('.skill-card');
    const percentLabel = card ? card.querySelector('.skill-percent') : null;
    if (!percentLabel) return;

    let current = 0;
    const stepTime = 16;
    const duration = 1200;
    const increment = targetPercent / (duration / stepTime);

    const timer = setInterval(() => {
      current += increment;
      if (current >= targetPercent) {
        percentLabel.textContent = targetPercent + '%';
        clearInterval(timer);
      } else {
        percentLabel.textContent = Math.floor(current) + '%';
      }
    }, stepTime);
  };

  // Trigger animation when skill bars enter the viewport
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateBar(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    progressBars.forEach((bar) => observer.observe(bar));
  } else {
    // Fallback for older browsers
    progressBars.forEach((bar) => animateBar(bar));
  }
}

/* ---------- 8. Contact Form Validation (contact.html) ---------- */
function setupContactFormValidation() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const charCount = document.getElementById('charCount');
  const formStatus = document.getElementById('formStatus');

  // Helper: Show error state for a field
  const setFieldError = (input, errorId, message) => {
    const group = input.closest('.form-group');
    const errorEl = document.getElementById(errorId);
    group.classList.add('invalid');
    group.classList.remove('valid');
    if (errorEl) errorEl.textContent = message;
  };

  // Helper: Show valid state for a field
  const setFieldValid = (input, errorId) => {
    const group = input.closest('.form-group');
    const errorEl = document.getElementById(errorId);
    group.classList.remove('invalid');
    group.classList.add('valid');
    if (errorEl) errorEl.textContent = '';
  };

  // Validate Name
  const validateName = () => {
    const value = nameInput.value.trim();
    const namePattern = /^[A-Za-z][A-Za-z\s.'-]*$/;

    if (value === '') {
      setFieldError(nameInput, 'nameError', 'Please enter your name.');
      return false;
    }
    if (value.length < 2) {
      setFieldError(
        nameInput,
        'nameError',
        'Name must be at least 2 characters long.'
      );
      return false;
    }
    if (!namePattern.test(value)) {
      setFieldError(
        nameInput,
        'nameError',
        'Please enter a valid name using letters only.'
      );
      return false;
    }
    setFieldValid(nameInput, 'nameError');
    return true;
  };

  // Validate Email
  const validateEmail = () => {
    const value = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (value === '') {
      setFieldError(emailInput, 'emailError', 'Please enter your email address.');
      return false;
    }
    if (!emailPattern.test(value)) {
      setFieldError(
        emailInput,
        'emailError',
        'Please enter a valid email address (e.g., name@example.com).'
      );
      return false;
    }
    setFieldValid(emailInput, 'emailError');
    return true;
  };

  // Validate Message
  const validateMessage = () => {
    const value = messageInput.value.trim();

    if (value === '') {
      setFieldError(messageInput, 'messageError', 'Please enter your message.');
      return false;
    }
    if (value.length < 10) {
      setFieldError(
        messageInput,
        'messageError',
        'Message must be at least 10 characters long.'
      );
      return false;
    }
    setFieldValid(messageInput, 'messageError');
    return true;
  };

  // Live character counter for message textarea
  if (charCount) {
    messageInput.addEventListener('input', () => {
      charCount.textContent = messageInput.value.length + ' characters';
    });
  }

  // Real-time validation while typing (only once user edits)
  nameInput.addEventListener('input', validateName);
  emailInput.addEventListener('input', validateEmail);
  messageInput.addEventListener('input', validateMessage);

  // Validate all fields on submit
  form.addEventListener('submit', (event) => {
    event.preventDefault(); // Prevent page reload since this is a static site

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isMessageValid = validateMessage();

    if (isNameValid && isEmailValid && isMessageValid) {
      const senderName = nameInput.value.trim();
      formStatus.className = 'form-status success';
      formStatus.textContent =
        'Thank you, ' +
        senderName +
        '! Your message has been validated and is ready to send.';

      // Reset form fields and validation styles
      form.reset();
      if (charCount) charCount.textContent = '0 characters';
      form.querySelectorAll('.form-group').forEach((group) => {
        group.classList.remove('valid', 'invalid');
      });
    } else {
      formStatus.className = 'form-status error';
      formStatus.textContent =
        'Please fix the highlighted fields before submitting.';
    }
  });
}
