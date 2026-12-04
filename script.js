const root = document.documentElement;

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
const themeToggle = document.getElementById("themeToggle");

/* ============================================
   THEME
============================================ */
function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    if (themeToggle) {
        themeToggle.textContent = theme === "dark" ? "☾" : "☼";
        themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    }

    try {
        localStorage.setItem("ev-theme", theme);
    } catch (e) {}
}

const initialTheme =
    root.getAttribute("data-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

applyTheme(initialTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(current === "dark" ? "light" : "dark");
    });
}

/* ============================================
   MOBILE MENU
============================================ */
if (menuToggle && nav) {
    const closeMenu = () => {
        nav.classList.remove("open");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");
    };

    menuToggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        menuToggle.textContent = isOpen ? "✕" : "☰";
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 650) closeMenu();
    });
}

/* ============================================
   PROJECT CARDS — reveal, spotlight, tilt
============================================ */
const cards = Array.from(document.querySelectorAll(".project-card"));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

/* Reveal on scroll */
if (reduceMotion || !("IntersectionObserver" in window)) {
    cards.forEach((card) => card.classList.add("is-visible"));
} else {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                const card = entry.target;
                const index = cards.indexOf(card);

                card.style.transitionDelay = `${Math.min(index, 3) * 80}ms`;

                requestAnimationFrame(() => {
                    card.classList.add("is-visible");
                });

                observer.unobserve(card);

                window.setTimeout(() => {
                    card.style.transitionDelay = "0ms";
                }, 1000);
            });
        },
        { threshold: 0.12 }
    );

    cards.forEach((card) => observer.observe(card));
}

/* Spotlight + 3D tilt */
if (!reduceMotion && finePointer) {
    cards.forEach((card) => {
        card.addEventListener("pointermove", (event) => {
            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const px = x / rect.width - 0.5;
            const py = y / rect.height - 0.5;

            card.style.setProperty("--mx", `${x}px`);
            card.style.setProperty("--my", `${y}px`);
            card.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
            card.style.setProperty("--ry", `${(px * 8).toFixed(2)}deg`);
        });

        card.addEventListener("pointerleave", () => {
            card.style.setProperty("--rx", "0deg");
            card.style.setProperty("--ry", "0deg");
            card.style.setProperty("--mx", "50%");
            card.style.setProperty("--my", "50%");
        });
    });
}