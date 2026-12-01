const films = [
  { client: "Mr Nader",           room: "Reception",            poster: "f1.jpg", src: "f1.mp4" },
  { client: "Mr Nader",           room: "Dining",               poster: "f2.jpg", src: "f2.mp4" },
  { client: "Mr Nader",           room: "Kitchen",              poster: "f3.jpg", src: "f3.mp4" },
  { client: "Abdullah Al Fawran", room: "Majlis",               poster: "f4.jpg", src: "f4.mp4" },
  { client: "Al Jaafari",         room: "Majlis",               poster: "f5.jpg", src: "f5.mp4" },
  { client: "Nader Al Anzi",      room: "Master suite",         poster: "f6.jpg", src: "f6.mp4" },
  { client: "Private residence",  room: "Living room",          poster: "f7.jpg", src: "f7.mp4" },
  { client: "Private residence",  room: "Bedroom",              poster: "f8.jpg", src: "f8.mp4" },
  { client: "Magda",              room: "Terrace & landscape",  poster: "f9.jpg", src: "f9.mp4" }
];

const grid = document.getElementById("filmGrid");

films.forEach((film, i) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.setAttribute("aria-label", `Play ${film.client} — ${film.room}`);
  card.innerHTML = `
    <div class="card__media">
      <img src="${film.poster}" alt="${film.client} — ${film.room}" loading="lazy" width="900" height="1600" />
      <video src="${film.src}" muted loop playsinline preload="none"></video>
      <span class="card__num">${String(i + 1).padStart(2, "0")}</span>
      <span class="card__play" aria-hidden="true"></span>
    </div>
    <div class="card__body">
      <span class="card__client">${film.client}</span>
      <span class="card__room">${film.room}</span>
    </div>`;
  grid.appendChild(card);

  const video = card.querySelector("video");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  card.addEventListener("mouseenter", () => {
    if (reduced) return;
    card.classList.add("is-playing");
    video.play().catch(() => {});
  });
  card.addEventListener("mouseleave", () => {
    card.classList.remove("is-playing");
    video.pause();
    video.currentTime = 0;
  });
  card.addEventListener("focus", () => {
    if (reduced) return;
    card.classList.add("is-playing");
    video.play().catch(() => {});
  });
  card.addEventListener("blur", () => {
    card.classList.remove("is-playing");
    video.pause();
  });
  card.addEventListener("click", () => openLightbox(film));
});

/* hero: skip the intro montage, land on the room */
const heroVideo = document.getElementById("heroVideo");
if (heroVideo) {
  heroVideo.addEventListener("loadedmetadata", () => {
    if (heroVideo.currentTime < 4) heroVideo.currentTime = 4;
  }, { once: true });
}

/* lightbox */
const lightbox = document.getElementById("lightbox");
const lightboxVideo = document.getElementById("lightboxVideo");
const lightboxClient = document.getElementById("lightboxClient");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxClose = document.getElementById("lightboxClose");
let lastFocused = null;

function openLightbox(film) {
  lastFocused = document.activeElement;
  lightboxClient.textContent = film.client;
  lightboxTitle.textContent = film.room;
  lightboxVideo.src = film.src;
  lightboxVideo.poster = film.poster;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxVideo.play().catch(() => {});
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxVideo.pause();
  lightboxVideo.removeAttribute("src");
  document.body.style.overflow = "";
  if (lastFocused) lastFocused.focus();
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
});

/* nav state + progress */
const nav = document.getElementById("nav");
const progress = document.getElementById("progress");

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle("is-scrolled", y > 24);
  const h = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = h > 0 ? `${(y / h) * 100}%` : "0%";
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* mobile menu */
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
burger.addEventListener("click", () => {
  const open = navLinks.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  })
);

/* reveal on scroll */
const revealItems = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealItems.forEach((el) => io.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("is-in"));
}
