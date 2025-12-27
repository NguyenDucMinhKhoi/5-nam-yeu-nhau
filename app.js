// ========================================
// PHOTO SLIDER
// ========================================

let currentSlideIndexes = new Map(); // Store current index for each slider

function moveSlide(button, direction) {
    const slider = button.closest('.photo-slider');
    const track = slider.querySelector('.slider-track');
    const slides = track.querySelectorAll('.photo');
    const dots = slider.querySelectorAll('.dot');
    
    // Get or initialize current index for this slider
    if (!currentSlideIndexes.has(slider)) {
        currentSlideIndexes.set(slider, 0);
    }
    
    let currentIndex = currentSlideIndexes.get(slider);
    currentIndex += direction;
    
    // Loop around
    if (currentIndex < 0) {
        currentIndex = slides.length - 1;
    } else if (currentIndex >= slides.length) {
        currentIndex = 0;
    }
    
    // Update position
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    
    // Update dots
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
    });
    
    // Save current index
    currentSlideIndexes.set(slider, currentIndex);
}

function goToSlide(dotElement, index) {
    const slider = dotElement.closest('.photo-slider');
    const track = slider.querySelector('.slider-track');
    const dots = slider.querySelectorAll('.dot');
    
    // Update position
    track.style.transform = `translateX(-${index * 100}%)`;
    
    // Update dots
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
    });
    
    // Save current index
    currentSlideIndexes.set(slider, index);
}

// Touch/Swipe support for mobile
document.addEventListener('DOMContentLoaded', () => {
    const sliders = document.querySelectorAll('.photo-slider');
    
    sliders.forEach(slider => {
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        
        const track = slider.querySelector('.slider-track');
        
        slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
        }, { passive: true });
        
        slider.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            currentX = e.touches[0].clientX;
        }, { passive: true });
        
        slider.addEventListener('touchend', () => {
            if (!isDragging) return;
            
            const diff = startX - currentX;
            const threshold = 50; // Minimum swipe distance
            
            if (Math.abs(diff) > threshold) {
                const prevBtn = slider.querySelector('.slider-btn.prev');
                if (diff > 0) {
                    // Swiped left, go next
                    moveSlide(slider.querySelector('.slider-btn.next'), 1);
                } else {
                    // Swiped right, go prev
                    moveSlide(prevBtn, -1);
                }
            }
            
            isDragging = false;
        });
        
        // Mouse drag support for desktop
        let mouseStartX = 0;
        let isMouseDragging = false;
        
        slider.addEventListener('mousedown', (e) => {
            mouseStartX = e.clientX;
            isMouseDragging = true;
            slider.style.cursor = 'grabbing';
        });
        
        slider.addEventListener('mousemove', (e) => {
            if (!isMouseDragging) return;
            e.preventDefault();
        });
        
        slider.addEventListener('mouseup', (e) => {
            if (!isMouseDragging) return;
            
            const diff = mouseStartX - e.clientX;
            const threshold = 50;
            
            if (Math.abs(diff) > threshold) {
                if (diff > 0) {
                    moveSlide(slider.querySelector('.slider-btn.next'), 1);
                } else {
                    moveSlide(slider.querySelector('.slider-btn.prev'), -1);
                }
            }
            
            isMouseDragging = false;
            slider.style.cursor = 'grab';
        });
        
        slider.addEventListener('mouseleave', () => {
            isMouseDragging = false;
            slider.style.cursor = 'default';
        });
        
        slider.style.cursor = 'grab';
    });
});

// Keyboard navigation (arrow keys)
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        // Find the slider in viewport
        const sliders = document.querySelectorAll('.photo-slider');
        sliders.forEach(slider => {
            const rect = slider.getBoundingClientRect();
            const inView = rect.top >= 0 && rect.bottom <= window.innerHeight;
            
            if (inView) {
                const button = e.key === 'ArrowLeft' ? 
                    slider.querySelector('.slider-btn.prev') : 
                    slider.querySelector('.slider-btn.next');
                moveSlide(button, e.key === 'ArrowLeft' ? -1 : 1);
            }
        });
    }
});

// ========================================
// BACKGROUND MUSIC
// ========================================

let musicPlaying = false;
const bgMusic = document.getElementById('bg-music');
const musicToggle = document.querySelector('.music-toggle');

// Function to toggle music
function toggleMusic() {
    if (musicPlaying) {
        bgMusic.pause();
        musicToggle.classList.remove('playing');
        musicPlaying = false;
    } else {
        // Try to play music
        const playPromise = bgMusic.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                musicToggle.classList.add('playing');
                musicPlaying = true;
            }).catch(error => {
                console.log('Autoplay prevented:', error);
            });
        }
    }
}

// Set initial volume to 30% for background music
bgMusic.volume = 0.3;

// Optional: Auto-play music when user interacts with page
// Note: Many browsers block autoplay, so this might not work without user interaction
let hasInteracted = false;

function attemptAutoPlay() {
    if (!hasInteracted && !musicPlaying) {
        hasInteracted = true;
        // Wait a bit before auto-playing
        setTimeout(() => {
            toggleMusic();
        }, 1000);
    }
}

// Try to auto-play on first user interaction
document.addEventListener('click', attemptAutoPlay, { once: true });
document.addEventListener('scroll', attemptAutoPlay, { once: true });

// ========================================
// TYPING EFFECT
// ========================================

function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.textContent = '';
    
    // Remove the blinking cursor during typing
    element.style.setProperty('--cursor-display', 'none');
    
    function type() {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            setTimeout(type, speed);
        } else {
            // Re-enable cursor after typing is complete
            element.style.removeProperty('--cursor-display');
        }
    }
    
    type();
}

// Initialize typing effect when page loads
window.addEventListener('DOMContentLoaded', () => {
    const typingElement = document.querySelector('.typing-text');
    const text = typingElement.getAttribute('data-text');
    typeWriter(typingElement, text, 80); // 80ms per character
});

// ========================================
// SCROLL ANIMATIONS
// ========================================

const observerOptions = {
    threshold: 0.15, // Trigger when 15% of element is visible
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Optional: Stop observing after animation triggers
            // observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all fade-in elements
function initScrollAnimations() {
    const fadeElements = document.querySelectorAll('.fade-in, .timeline-item');
    fadeElements.forEach(element => {
        observer.observe(element);
    });
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', initScrollAnimations);

// ========================================
// SCROLL PROGRESS & HERO FADE
// ========================================

// Add scroll detection for hero section - fade out button when scrolling
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero');
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Add 'scrolled' class when user scrolls down even a little bit
    if (scrollTop > 50) {
        hero.classList.add('scrolled');
    } else {
        hero.classList.remove('scrolled');
    }
    
    lastScrollTop = scrollTop;
}, { passive: true });

// Smooth scroll with offset for better positioning
document.querySelectorAll('a[href^="#"], button[onclick*="scrollIntoView"]').forEach(element => {
    element.addEventListener('click', function(e) {
        // Let the inline onclick handle it with smooth behavior
        // This is just for additional smoothness
    });
});

// ========================================
// LETTER MODAL
// ========================================

function openLetter() {
    const modal = document.getElementById('letter-modal');
    modal.classList.add('show');
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
}

function closeLetter() {
    const modal = document.getElementById('letter-modal');
    modal.classList.remove('show');
    // Restore body scroll
    document.body.style.overflow = 'auto';
}

// Close modal when clicking outside the letter content
window.addEventListener('click', (event) => {
    const modal = document.getElementById('letter-modal');
    if (event.target === modal) {
        closeLetter();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        const modal = document.getElementById('letter-modal');
        if (modal.classList.contains('show')) {
            closeLetter();
        }
    }
});

// ========================================
// EASTER EGG
// ========================================

let easterEggSequence = '';
const easterEggTrigger = 'xuanan';
let easterEggTimeout;
let easterEggShown = false;

document.addEventListener('keydown', (event) => {
    // Clear timeout if user is actively typing
    clearTimeout(easterEggTimeout);
    
    // Add the pressed key to sequence (convert to lowercase)
    easterEggSequence += event.key.toLowerCase();
    
    // Keep only the last characters equal to trigger length
    if (easterEggSequence.length > easterEggTrigger.length) {
        easterEggSequence = easterEggSequence.slice(-easterEggTrigger.length);
    }
    
    // Check if the sequence matches the trigger
    if (easterEggSequence === easterEggTrigger && !easterEggShown) {
        showEasterEgg();
        easterEggShown = true;
    }
    
    // Reset sequence after 2 seconds of inactivity
    easterEggTimeout = setTimeout(() => {
        easterEggSequence = '';
    }, 2000);
});

function showEasterEgg() {
    const easterEgg = document.getElementById('easter-egg');
    easterEgg.classList.add('show');
    
    // Hide after 5 seconds
    setTimeout(() => {
        easterEgg.classList.remove('show');
        // Allow triggering again after hiding
        setTimeout(() => {
            easterEggShown = false;
        }, 1000);
    }, 5000);
}

// ========================================
// SMOOTH SCROLL FOR NAVIGATION
// ========================================

// Add smooth scroll behavior for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ========================================
// PARALLAX EFFECT (Optional Enhancement)
// ========================================

// Subtle parallax effect on scroll
let ticking = false;

window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            const scrolled = window.pageYOffset;
            const parallaxElements = document.querySelectorAll('.hero-content');
            
            parallaxElements.forEach(element => {
                const speed = 0.5;
                element.style.transform = `translateY(${scrolled * speed}px)`;
            });
            
            ticking = false;
        });
        ticking = true;
    }
});

// ========================================
// LOADING ANIMATION (Optional)
// ========================================

window.addEventListener('load', () => {
    // Ensure hero section is visible
    document.querySelector('.hero').style.opacity = '1';
});

// ========================================
// CONSOLE MESSAGE (Easter Egg #2)
// ========================================

console.log('%c💕 Chúc mừng 5 năm bên nhau! 💕', 
    'font-size: 20px; color: #d4a5a5; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.2);');
console.log('%cMade with love by Khôi 💌', 
    'font-size: 14px; color: #8a7a72; font-style: italic;');
