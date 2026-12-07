document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    const closeMenu = () => {
        if (navLinks && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            document.body.classList.remove('no-scroll');
            if (menuToggle) {
                menuToggle.setAttribute('aria-expanded', 'false');
                const icon = menuToggle.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        }
    };

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            const isActive = navLinks.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', isActive);
            document.body.classList.toggle('no-scroll', isActive);
            
            // Toggle icon between bars and times
            const icon = menuToggle.querySelector('i');
            if (isActive) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Close mobile menu when a link is clicked
    const navItems = document.querySelectorAll('.nav-links a, .logo');

    // Reading Progress Bar
    const navbar = document.querySelector('.navbar');
    let scrollProgress;

    if (navbar) {
        scrollProgress = document.createElement('div');
        scrollProgress.id = 'scroll-progress';
        scrollProgress.setAttribute('role', 'progressbar');
        scrollProgress.setAttribute('aria-label', 'Reading progress');
        scrollProgress.setAttribute('aria-valuenow', '0');
        scrollProgress.setAttribute('aria-valuemin', '0');
        scrollProgress.setAttribute('aria-valuemax', '100');
        navbar.appendChild(scrollProgress);
    }

    // Back to Top Button Logic
    const backToTop = document.getElementById('back-to-top');
    if (backToTop || scrollProgress) {
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;

            // Back to Top
            if (backToTop) {
                if (scrollY > 500) {
                    backToTop.classList.add('active');
                } else {
                    backToTop.classList.remove('active');
                }
            }

            // Progress Bar
            if (scrollProgress) {
                const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
                if (totalHeight > 0) {
                    const progress = (scrollY / totalHeight) * 100;
                    scrollProgress.style.width = `${progress}%`;
                    scrollProgress.setAttribute('aria-valuenow', Math.round(progress));
                }
            }
        });

        if (backToTop) {
            backToTop.addEventListener('click', () => {
                const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({
                    top: 0,
                    behavior: prefersReducedMotion ? 'auto' : 'smooth'
                });
                const focusTarget = document.getElementById('home') || document.getElementById('main-content');
                if (focusTarget) focusTarget.focus();
            });
        }
    }

    // ScrollSpy Implementation
    const sections = document.querySelectorAll('section[id]');
    const observerOptions = {
        rootMargin: '-20% 0px -70% 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navItems.forEach(link => {
                    const isActive = link.getAttribute('href') === `#${id}`;
                    link.classList.toggle('active', isActive);
                    if (isActive) {
                        link.setAttribute('aria-current', 'location');
                    } else {
                        link.removeAttribute('aria-current');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));

    navItems.forEach(item => {
        item.addEventListener('click', closeMenu);
    });

    // Form Submission Handling (Demo)
    const contactForm = document.getElementById('contactForm');
    const feedback = document.getElementById('form-feedback');
    const messageArea = document.getElementById('message');
    const charCounter = document.getElementById('char-counter');
    let feedbackTimeout;

    if (messageArea && charCounter) {
        const autoExpand = () => {
            messageArea.style.height = 'auto';
            messageArea.style.height = `${Math.max(120, messageArea.scrollHeight)}px`;
        };

        const updateCounter = () => {
            const length = messageArea.value.length;
            const maxLength = messageArea.maxLength;
            charCounter.textContent = `${length} / ${maxLength}`;
            charCounter.classList.toggle('limit-reached', length >= maxLength);
            charCounter.classList.toggle('warning', length >= maxLength * 0.9 && length < maxLength);
            autoExpand();
        };

        const autoExpand = () => {
            messageArea.style.height = 'auto';
            messageArea.style.height = `${messageArea.scrollHeight}px`;
        };

        messageArea.addEventListener('input', () => {
            updateCounter();
            autoExpand();
        });
        // Call immediately to handle page load or browser restore state
        updateCounter();
        autoExpand();
    }

    const inputWrappers = document.querySelectorAll('.input-wrapper');
    const updateClearBtns = () => inputWrappers.forEach(w => {
        const i = w.querySelector('input'), b = w.querySelector('.clear-input-btn');
        if (i && b) b.hidden = !i.value;
    });
    inputWrappers.forEach(w => {
        const i = w.querySelector('input'), b = w.querySelector('.clear-input-btn');
        if (i && b) {
            i.addEventListener('input', () => { b.hidden = !i.value; });
            i.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && i.value) {
                    i.value = '';
                    b.hidden = true;
                    i.dispatchEvent(new Event('input'));
                    e.stopPropagation();
                }
            });
            b.addEventListener('click', () => {
                i.value = '';
                b.hidden = true;
                i.dispatchEvent(new Event('input'));
                i.focus();
            });
        }
    });
    updateClearBtns();

    if (contactForm) {
        const resetCounter = () => {
            if (charCounter && messageArea) {
                charCounter.textContent = `0 / ${messageArea.maxLength}`;
                charCounter.classList.remove('limit-reached', 'warning');
                messageArea.style.height = 'auto';
            }
            updateClearBtns();
        };

        contactForm.addEventListener('reset', resetCounter);

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('name').value;
            const btn = contactForm.querySelector('button');
            const originalHTML = btn.innerHTML;
            
            btn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
            btn.disabled = true;
            if (feedback) feedback.textContent = '';

            setTimeout(() => {
                if (feedback) {
                    feedback.textContent = `Thank you, ${name}! Your message has been sent (demo).`;
                    clearTimeout(feedbackTimeout);
                    feedbackTimeout = setTimeout(() => feedback.textContent = '', 5000);
                }
                contactForm.reset();
                resetCounter();
                btn.innerHTML = originalHTML;
                btn.disabled = false;
            }, 1500);
        });
    }


    // Copy to Clipboard for Code Blocks
    const codeBlocks = document.querySelectorAll('.code-block');
    codeBlocks.forEach(block => {
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-btn';
        copyBtn.setAttribute('aria-label', 'Copy code to clipboard');
        copyBtn.removeAttribute('title');
        copyBtn.setAttribute('data-tooltip', 'Copy code');
        copyBtn.innerHTML = '<i class="far fa-copy" aria-hidden="true"></i>';
        block.appendChild(copyBtn);

        let isCopying = false;
        copyBtn.addEventListener('click', () => {
            if (isCopying) return;
            isCopying = true;

            const code = block.querySelector('code').innerText.trim();
            navigator.clipboard.writeText(code).then(() => {
                copyBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i>';
                copyBtn.classList.add('copied');
                copyBtn.setAttribute('aria-label', 'Code copied!');
                copyBtn.setAttribute('data-tooltip', 'Code copied!');
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="far fa-copy" aria-hidden="true"></i>';
                    copyBtn.classList.remove('copied');
                    copyBtn.setAttribute('aria-label', 'Copy code to clipboard');
                    copyBtn.setAttribute('data-tooltip', 'Copy code');
                    isCopying = false;
                }, 2000);
            }).catch(() => {
                copyBtn.setAttribute('aria-label', 'Failed to copy code');
                copyBtn.setAttribute('data-tooltip', 'Failed to copy code');
                setTimeout(() => {
                    copyBtn.setAttribute('aria-label', 'Copy code to clipboard');
                    copyBtn.setAttribute('data-tooltip', 'Copy code');
                    isCopying = false;
                }, 2000);
            });
        });
    });

    // Close mobile menu on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (navLinks && navLinks.classList.contains('active')) {
                const focusInMenu = (navLinks && navLinks.contains(document.activeElement)) || document.activeElement === menuToggle;
                closeMenu();
                if (focusInMenu && menuToggle) {
                    menuToggle.focus();
                }
            }
        }
    });

    // Copy Email to Clipboard
    const copyEmailBtn = document.querySelector('.copy-email-btn');
    if (copyEmailBtn) {
        let isCopying = false;
        copyEmailBtn.addEventListener('click', () => {
            if (isCopying) return;
            isCopying = true;

            const email = copyEmailBtn.getAttribute('data-email');
            const origLabel = copyEmailBtn.getAttribute('aria-label') || 'Copy email address';
            const origTooltip = copyEmailBtn.getAttribute('data-tooltip') || 'Copy email address';
            navigator.clipboard.writeText(email).then(() => {
                const icon = copyEmailBtn.querySelector('i');
                const originalIconClass = icon.className;

                icon.className = 'fas fa-check';
                copyEmailBtn.classList.add('copied');
                copyEmailBtn.setAttribute('aria-label', 'Email copied!');
                copyEmailBtn.setAttribute('data-tooltip', 'Email copied!');

                setTimeout(() => {
                    icon.className = originalIconClass;
                    copyEmailBtn.classList.remove('copied');
                    copyEmailBtn.setAttribute('aria-label', origLabel);
                    copyEmailBtn.setAttribute('data-tooltip', origTooltip);
                    isCopying = false;
                }, 2000);
            }).catch(() => {
                copyEmailBtn.setAttribute('aria-label', 'Failed to copy email');
                copyEmailBtn.setAttribute('data-tooltip', 'Failed to copy email');
                setTimeout(() => {
                    copyEmailBtn.setAttribute('aria-label', origLabel);
                    copyEmailBtn.setAttribute('data-tooltip', origTooltip);
                    isCopying = false;
                }, 2000);
            });
        });
    }

    // Handle initial URL hash on page load
    if (window.location.hash && window.location.hash.length > 1) {
        const hashId = window.location.hash.slice(1);
        const initialTarget = document.getElementById(hashId);
        if (initialTarget) {
            setTimeout(() => {
                initialTarget.focus();
            }, 100);
        }
    }

    // Smooth Scroll for Anchor Links (Optional JS enhancement for older browsers)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Account for fixed navbar height
                const headerOffset = 70;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.scrollY - headerOffset;

                const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: prefersReducedMotion ? "auto" : "smooth"
                });

                // Move focus to target element
                targetElement.focus();
            }
        });
    });

    // ScrollSpy Implementation
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navItems.forEach(link => {
                    link.classList.remove('active');
                    link.removeAttribute('aria-current');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                        link.setAttribute('aria-current', 'location');
                    }
                });
            }
        });
    }, observerOptions);

    const sections = document.querySelectorAll('section[id]');
    sections.forEach(section => observer.observe(section));
});
