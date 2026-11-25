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
