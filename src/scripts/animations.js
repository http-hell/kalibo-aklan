import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const queries = {
  desktop: "(min-width: 761px)",
  mobile: "(max-width: 760px)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
};

function initializeMotion() {
  const motionPreference = window.matchMedia(queries.reducedMotion);
  const heroVideo = document.querySelector("[data-hero-video]");
  const mediaContext = gsap.matchMedia();

  const handleVideoPlaying = () => heroVideo?.classList.add("is-playing");
  const handleVideoError = () =>
    console.warn("Hero video failed to load; the still image remains visible.");

  const setVideoPlayback = () => {
    if (!heroVideo) return;

    if (motionPreference.matches) {
      heroVideo.autoplay = false;
      heroVideo.pause();
      heroVideo.classList.remove("is-playing");
      return;
    }

    heroVideo.muted = true;
    heroVideo.autoplay = true;
    heroVideo.play().catch((error) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.warn("Hero video could not autoplay; the still image remains visible.", error);
    });
  };

  if (heroVideo) {
    heroVideo.addEventListener("playing", handleVideoPlaying);
    heroVideo.addEventListener("error", handleVideoError);
    motionPreference.addEventListener("change", setVideoPlayback);
    setVideoPlayback();
  }

  // Header scroll state
  const header = document.querySelector(".site-header");
  if (header) {
    const updateHeaderScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 20);
    };
    window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    updateHeaderScroll();
  }

  mediaContext.add(queries, (context) => {
    const { desktop, reducedMotion } = context.conditions;
    const heroIntro = document.querySelector("[data-hero-intro]");
    const pageHeader = document.querySelector(".page-hero-content");
    const revealElements = [...document.querySelectorAll(".reveal, [data-reveal]")].filter(
      (element) => element !== heroIntro && element !== pageHeader,
    );

    if (reducedMotion) return;

    // ── Hero intro ─────────────────────────────────────────
    if (heroIntro) {
      const lines = heroIntro.querySelectorAll("[data-hero-line]");
      gsap
        .timeline({
          delay: 0.18,
          defaults: { ease: "power4.out" },
        })
        .fromTo(
          lines,
          { autoAlpha: 0, y: desktop ? 28 : 18, filter: "blur(4px)" },
          {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            clearProps: "transform,opacity,visibility,filter",
            duration: desktop ? 0.9 : 0.65,
            stagger: desktop ? 0.14 : 0.09,
          },
        );
    } else if (pageHeader) {
      // ── Page header ──────────────────────────────────────
      gsap
        .timeline({
          delay: 0.08,
          defaults: { ease: "power3.out" },
        })
        .fromTo(
          pageHeader.querySelectorAll(".eyebrow, h1, p"),
          { autoAlpha: 0, y: desktop ? 20 : 14 },
          {
            autoAlpha: 1,
            y: 0,
            clearProps: "transform,opacity,visibility",
            duration: desktop ? 0.62 : 0.46,
            stagger: desktop ? 0.1 : 0.07,
          },
        );
    }

    // ── Scroll progress bar ─────────────────────────────────
    const progressBar = document.querySelector(".scroll-progress-bar");
    if (progressBar) {
      gsap.set(progressBar, { scaleX: 0, transformOrigin: "left center" });
      gsap.to(progressBar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "max",
          scrub: 0.2,
        },
      });
    }

    // ── Scroll-reveal ───────────────────────────────────────
    revealElements.forEach((element, index) => {
      const delay = element.dataset.revealDelay
        ? parseFloat(element.dataset.revealDelay)
        : 0;

      gsap.fromTo(
        element,
        { autoAlpha: 0, y: desktop ? 28 : 18 },
        {
          autoAlpha: 1,
          y: 0,
          delay,
          clearProps: "transform,opacity,visibility",
          duration: desktop ? 0.72 : 0.52,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 90%",
            once: true,
          },
        },
      );
    });

    // ── Card grid stagger ───────────────────────────────────
    const cardGrids = document.querySelectorAll(".card-grid, .festival-grid, .story-grid");
    cardGrids.forEach((grid) => {
      const cards = [...grid.querySelectorAll(".content-card, .story-card")];
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: desktop ? 32 : 20 },
        {
          autoAlpha: 1,
          y: 0,
          clearProps: "transform,opacity,visibility",
          duration: desktop ? 0.65 : 0.5,
          ease: "power3.out",
          stagger: { each: 0.1, from: "start" },
          scrollTrigger: {
            trigger: grid,
            start: "top 88%",
            once: true,
          },
        },
      );
    });

    // ── Festival feature two-column ─────────────────────────
    const festivalFeature = document.querySelector(".festival-feature");
    if (festivalFeature) {
      const children = festivalFeature.querySelectorAll(".festival-photo, .festival-context");
      gsap.fromTo(
        children,
        { autoAlpha: 0, x: (i) => (desktop ? (i === 0 ? -24 : 24) : 0), y: (i) => desktop ? 0 : 20 },
        {
          autoAlpha: 1,
          x: 0,
          y: 0,
          clearProps: "transform,opacity,visibility",
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: festivalFeature,
            start: "top 86%",
            once: true,
          },
        },
      );
    }

    // ── Craft gallery stagger ────────────────────────────────
    const craftGallery = document.querySelector(".craft-gallery");
    if (craftGallery) {
      const figures = craftGallery.querySelectorAll(".craft-figure");
      gsap.fromTo(
        figures,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          clearProps: "transform,opacity,visibility",
          duration: 0.68,
          ease: "power3.out",
          stagger: 0.14,
          scrollTrigger: {
            trigger: craftGallery,
            start: "top 88%",
            once: true,
          },
        },
      );
    }

    // ── Visitor checks stagger ───────────────────────────────
    const visitorChecks = document.querySelectorAll(".visitor-check");
    if (visitorChecks.length) {
      gsap.fromTo(
        visitorChecks,
        { autoAlpha: 0, x: -18 },
        {
          autoAlpha: 1,
          x: 0,
          clearProps: "transform,opacity,visibility",
          duration: 0.58,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: visitorChecks[0],
            start: "top 88%",
            once: true,
          },
        },
      );
    }

    // ── Visit landscape section ──────────────────────────────
    const visitLandscape = document.querySelector(".visit-landscape");
    if (visitLandscape) {
      const photo = visitLandscape.querySelector(".visit-photo");
      const copy = visitLandscape.querySelector(".visit-landscape-copy");
      if (photo && copy && desktop) {
        gsap.fromTo(
          [photo, copy],
          { autoAlpha: 0, x: (i) => (i === 0 ? -20 : 20) },
          {
            autoAlpha: 1,
            x: 0,
            clearProps: "transform,opacity,visibility",
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: {
              trigger: visitLandscape,
              start: "top 86%",
              once: true,
            },
          },
        );
      }
    }

    // ── Page hero parallax image ─────────────────────────────
    const parallaxImage = document.querySelector("[data-parallax-image]");
    if (parallaxImage && desktop) {
      const heroSection = parallaxImage.closest(".page-hero");
      if (heroSection) {
        gsap.fromTo(
          parallaxImage,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: heroSection,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
            },
          },
        );
      }
    }

    // ── Closing note parallax ────────────────────────────────
    const closingNotes = document.querySelectorAll(".closing-note");
    closingNotes.forEach((note) => {
      if (!desktop) return;
      gsap.fromTo(
        note.querySelector(".closing-note-inner"),
        { y: 16 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: note,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        },
      );
    });
  });

  return () => {
    mediaContext.revert();
    motionPreference.removeEventListener("change", setVideoPlayback);
    heroVideo?.removeEventListener("playing", handleVideoPlaying);
    heroVideo?.removeEventListener("error", handleVideoError);
    heroVideo?.pause();
    heroVideo?.classList.remove("is-playing");
  };
}

let cleanupMotion = initializeMotion();

function handlePageHide() {
  cleanupMotion();
}

function handlePageShow(event) {
  if (event.persisted) cleanupMotion = initializeMotion();
}

window.addEventListener("pagehide", handlePageHide);
window.addEventListener("pageshow", handlePageShow);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    cleanupMotion();
    window.removeEventListener("pagehide", handlePageHide);
    window.removeEventListener("pageshow", handlePageShow);
  });
}
