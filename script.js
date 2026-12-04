import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(SplitText);

const page = document.querySelector(".page");
const navLogo = document.querySelector(".nav-logo");
const navToggler = document.querySelector(".nav-toggler");
const menuCols = document.querySelectorAll(".menu-col");
const isMobile = window.matchMedia("(max-width: 999px)");

const lenis = new Lenis({ wrapper: page, content: page, autoRaf: true });

SplitText.create(".menu-col a", {
  type: "words",
  wordsClass: "word",
  mask: "words",
});

SplitText.create(".hero-description", {
  type: "words",
  wordsClass: "word",
  mask: "words",
});

let isNavHidden = false;

lenis.on("scroll", ({ direction }) => {
  const hide = direction === 1;
  if (hide === isNavHidden) return;
  isNavHidden = hide;

  gsap.to(navLogo, {
    x: hide ? -300 : 0,
    duration: 1.5,
    ease: "power3.out",
    overwrite: true,
  });
  gsap.to(navToggler, {
    x: hide ? 300 : 0,
    duration: 1,
    ease: "power3.out",
    overwrite: true,
  });
});

let isMenuOpen = false;
let menuTl;

navToggler.addEventListener("click", () => {
  isMenuOpen = !isMenuOpen;
  navToggler.classList.toggle("open", isMenuOpen);
  isMenuOpen ? lenis.stop() : lenis.start();

  menuTl?.kill();
  menuTl = gsap.timeline();

  menuTl.to(page, {
    y: isMenuOpen ? (isMobile.matches ? "65svh" : "50svh") : 0,
    scale: isMenuOpen ? (isMobile.matches ? 0.85 : 0.95) : 1,
    borderRadius: isMenuOpen ? "20px" : "0px",
    duration: 1,
    ease: "power3.inOut",
  });

  menuCols.forEach((col) => {
    col.querySelectorAll("a").forEach((link, i) => {
      menuTl.to(
        link.querySelectorAll(".word"),
        {
          y: isMenuOpen ? "0%" : "100%",
          duration: isMenuOpen ? 1 : 0.75,
          ease: "power3.out",
        },
        isMenuOpen ? 0.65 + i * 0.1 : 0.1,
      );
    });
  });
});

const preloaderBlocks = gsap.utils.toArray(".preloader-block");
const nestedBlocks = preloaderBlocks.slice(1);

gsap.set(nestedBlocks, { rotation: -180, transformOrigin: "left center" });

new SplitText(".preloader-copy p", {
  type: "chars",
  charsClass: "char",
});

gsap.set(".hero-copy > *", { opacity: 0, y: 40 });
gsap.set(".hero-img img", { opacity: 0, scale: 1.1 });

const tl = gsap.timeline({ delay: 1 });

tl.to(".char", {
  opacity: 1,
  duration: 0.15,
  stagger: 0.1,
});

tl.from(
  ".preloader",
  {
    scale: 0,
    duration: 0.35,
    ease: "back.out(1.8)",
    transformOrigin: "25% center",
  },
  "<",
);

tl.to(
  nestedBlocks,
  {
    delay: 0.25,
    rotation: 0,
    duration: 0.65,
    ease: "power3.inOut",
    stagger: 0.75,
  },
  "<",
);

tl.to([".preloader-copy", ".preloader-block"], {
  opacity: 0,
  duration: 0.5,
});

tl.to(".preloader-overlay", {
  "--wipe": "360deg",
  duration: 1,
  ease: "power3.inOut",
});

tl.set(".preloader-overlay", { pointerEvents: "none" });

tl.to(
  ".hero-copy > *",
  {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: "power3.out",
    stagger: 0.1,
  },
  "-=0.6",
);

tl.to(
  ".hero-description .word",
  {
    y: "0%",
    duration: 0.75,
    stagger: 0.05,
    ease: "power3.out",
  },
  "-=0.8",
);

tl.to(
  ".hero-img img",
  {
    opacity: 1,
    scale: 1,
    duration: 1.2,
    ease: "power3.out",
  },
  "-=0.6",
);

document.querySelectorAll(".split-track").forEach((track) => {
  const images = (track.dataset.images || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!images.length) return;
  const repeats = 3;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < repeats; i++) {
    images.forEach((src) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.loading = "lazy";
      fragment.appendChild(img);
    });
  }
  track.appendChild(fragment);
});

const galleryTrack = document.querySelector(".gallery-track");
const galleryMq = window.matchMedia("(max-width: 1000px)");

function setupGalleryAutoplay() {
  if (!galleryTrack) return;
  const items = galleryTrack.querySelectorAll(".gallery-item");
  if (items.length < 2) return;

  let index = 0;
  let timer = null;

  const advance = () => {
    index = (index + 1) % items.length;
    galleryTrack.scrollTo({
      left: items[index].offsetLeft,
      behavior: "smooth",
    });
  };

  const start = () => {
    if (timer) clearInterval(timer);
    timer = setInterval(advance, 3000);
  };

  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };

  const update = () => {
    if (!galleryMq.matches) {
      stop();
      return;
    }
    start();
  };

  galleryTrack.addEventListener("pointerdown", () => {
    stop();
  });
  galleryTrack.addEventListener("pointerup", update);
  galleryTrack.addEventListener("scroll", () => {
    const scrollLeft = galleryTrack.scrollLeft;
    let nearest = 0;
    let minDist = Infinity;
    items.forEach((item, i) => {
      const dist = Math.abs(item.offsetLeft - scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        nearest = i;
      }
    });
    index = nearest;
  });

  galleryMq.addEventListener("change", update);
  update();
}

setupGalleryAutoplay();

const transitionOverlay = document.querySelector(".transition-overlay");
let isTransitioning = false;

function revealPage() {
  if (!transitionOverlay) return;
  gsap.set(transitionOverlay, { y: 0, autoAlpha: 1 });
  gsap.to(transitionOverlay, {
    y: "-100%",
    duration: 0.8,
    delay: 0.15,
    ease: "power4.inOut",
  });
}

function navigateTo(href) {
  gsap.to(transitionOverlay, {
    y: 0,
    duration: 0.6,
    ease: "power4.inOut",
    onComplete: () => {
      window.location.href = href;
    },
  });
}

function coverPage() {
  if (!transitionOverlay) return;
  gsap.set(transitionOverlay, { y: 0, autoAlpha: 1 });
}

if (transitionOverlay) {
  revealPage();

  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      isTransitioning = false;
      revealPage();
    }
  });

  document.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = link.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")
      ) {
        return;
      }
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      const isInternal = href.startsWith("/") && !href.startsWith("//");
      if (!isInternal || isTransitioning) return;
      isTransitioning = true;
      e.preventDefault();
      navigateTo(href);
    });
  });
}
