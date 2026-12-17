// ===============================
// HOUSE OF SAEYL - WEBSITE
// ===============================

// ===============================
// HEADER SCROLL EFFECT
// ===============================

const header = document.getElementById("siteHeader");

if (header) {
  window.addEventListener(
    "scroll",
    () => {
      header.classList.toggle("scrolled", window.scrollY > 90);
    },
    { passive: true }
  );
}

// ===============================
// MOBILE MENU
// ===============================

const mobileMenu = document.getElementById("mobileMenu");
const menuToggle = document.getElementById("menuToggle");
const menuClose = document.getElementById("menuClose");

if (mobileMenu && menuToggle && menuClose) {
  menuToggle.addEventListener("click", () => {
    mobileMenu.classList.add("open");
  });

  menuClose.addEventListener("click", () => {
    mobileMenu.classList.remove("open");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
    });
  });
}

// ===============================
// SCROLL REVEAL
// ===============================

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.14,
  }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

// Keep the supplied film quiet and give visitors control of its motion.
const heroVideo = document.getElementById("heroVideo");
const heroVideoToggle = document.getElementById("heroVideoToggle");
if (heroVideo && heroVideoToggle) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const syncVideoButton = () => {heroVideoToggle.textContent = heroVideo.paused ? "Play video" : "Pause video";heroVideoToggle.setAttribute("aria-label",heroVideo.paused ? "Play hero video" : "Pause hero video");};
  heroVideo.muted = true;
  if (matchMedia("(max-width: 800px)").matches) heroVideo.poster = "assets/images/editorial/coloured-mobile.jpg";
  heroVideoToggle.addEventListener("click",()=>{if(heroVideo.paused)heroVideo.play().catch(syncVideoButton);else heroVideo.pause();});
  heroVideo.addEventListener("play",syncVideoButton);
  heroVideo.addEventListener("pause",syncVideoButton);
  const respectMotion = () => {if(reduceMotion.matches){heroVideo.autoplay=false;heroVideo.pause();}};
  reduceMotion.addEventListener("change",respectMotion);
  respectMotion();
}

// Prefer music on, while respecting a visitor's saved choice and browser autoplay policy.
const heroMusic = document.getElementById("heroMusic");
const heroMusicToggle = document.getElementById("heroMusicToggle");
if (heroMusic && heroMusicToggle) {
  heroMusic.autoplay = false;
  heroMusic.pause();
  let wanted = true;
  try { wanted = localStorage.getItem("saeyl-music") !== "off"; } catch {}
  heroMusic.volume = 0.35;
  const sync = () => {
    const playing = !heroMusic.paused;
    heroMusicToggle.textContent = playing ? "Music on ♪" : wanted ? "Enable music ♪" : "Music off ♪";
    heroMusicToggle.setAttribute("aria-label",playing ? "Turn music off" : "Turn music on");
    heroMusicToggle.setAttribute("aria-pressed",String(playing));
  };
  const attempt = async () => { if (!wanted || document.hidden) return; try { await heroMusic.play(); } catch { sync(); } };
  heroMusicToggle.addEventListener("click",async () => {
    wanted = heroMusic.paused;
    try { localStorage.setItem("saeyl-music",wanted ? "on" : "off"); } catch {}
    if (wanted) await attempt(); else heroMusic.pause();
    sync();
  });
  const firstInteraction = (event) => {
    if (event.target instanceof Element && event.target.closest("#heroMusicToggle")) return;
    attempt();
    document.removeEventListener("pointerdown",firstInteraction);
    document.removeEventListener("keydown",firstInteraction);
  };
  document.addEventListener("pointerdown",firstInteraction);
  document.addEventListener("keydown",firstInteraction);
  heroMusic.addEventListener("play",sync);
  heroMusic.addEventListener("pause",sync);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)heroMusic.pause();else attempt();});
  sync();
  if (wanted) attempt();
}

// Model films load only when a visitor chooses to watch.
document.querySelectorAll('.film-gallery').forEach(figure=>{
 const film=figure.querySelector('video');
 const button=figure.querySelector('.model-video-toggle');
 if(!film||!button)return;
 const label=button.querySelector('.video-label');
 const sync=()=>{button.classList.toggle('is-playing',!film.paused);if(label)label.textContent=film.paused?'Play model video':'Pause model video';};
 button.addEventListener('click',async()=>{
   if(film.paused){try{await film.play();}catch{if(label)label.textContent='Retry model video';}}
   else film.pause();
 });
 film.addEventListener('play',sync);film.addEventListener('pause',sync);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause();});
});
