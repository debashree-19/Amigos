"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { imageUrl } from "@/lib/image-url";

// Full-width hero slides that change every 5 seconds (the progress bar's CSS
// animation ends → next slide). Pauses on hover, keyboard focus, a hidden tab
// or the pause button; no autoplay for people who ask for reduced motion.
//
// A slide is either an admin banner (`image`: a full photo, washed white on
// the left under the text) or a built-in one (`product`: a product cut-out on
// a light studio backdrop). The heading's first line is green, `highlight`
// (its second line) orange; an orange and green wave runs along the bottom.
export default function HeroSlider({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touch = useRef(null);
  const count = slides.length;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMedia = () => setReduced(media.matches);
    const onVisibility = () => setHidden(document.hidden);
    onMedia();
    media.addEventListener("change", onMedia);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      media.removeEventListener("change", onMedia);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const go = (i) => setIndex((i + count) % count);
  const running = count > 1 && !paused && !hovered && !hidden && !reduced;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      // The navbar floats over the top of the hero, so the hero starts under it.
      className="relative isolate overflow-hidden bg-surface -mt-(--header-h)"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? index + 1 : index - 1);
      }}
    >
      <div className="relative h-[calc(640px+var(--header-h))] sm:h-[calc(540px+var(--header-h))] lg:h-[calc(600px+var(--header-h))] xl:h-[calc(640px+var(--header-h))]">
        {slides.map((s, i) => (
          <Slide
            key={s.id}
            slide={s}
            active={i === index}
            first={i === 0}
            label={`${i + 1} of ${count}`}
            reduced={reduced}
          />
        ))}
      </div>

      <Wave />

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-30">
          <div className="max-w-7xl mx-auto px-page-margin pb-12 sm:pb-14 lg:pb-16 flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play slides" : "Pause slides"}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-white/80 text-primary shadow-sm backdrop-blur-md hover:bg-white transition-colors"
            >
              <Icon name={paused ? "play_arrow" : "pause"} size={22} />
            </button>
            <ol className="flex items-center gap-gutter-sm">
              {slides.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Show slide ${i + 1}`}
                    aria-current={i === index ? "true" : undefined}
                    className="group flex flex-col items-start gap-1.5 py-gutter-xs font-mono text-label-sm tabular-nums text-primary"
                  >
                    <span
                      className={
                        i === index
                          ? "opacity-100"
                          : "opacity-60 group-hover:opacity-100"
                      }
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="relative block h-0.5 w-10 sm:w-16 overflow-hidden rounded-full bg-primary/20">
                      {i === index && (
                        <span
                          key={index}
                          onAnimationEnd={() => go(index + 1)}
                          className="absolute inset-0 origin-left bg-secondary animate-slide-progress"
                          style={{
                            animationPlayState: running ? "running" : "paused",
                            ...(reduced && { transform: "scaleX(1)" }),
                          }}
                        />
                      )}
                      {i < index && (
                        <span className="absolute inset-0 bg-primary/50" />
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="hidden sm:flex items-center gap-gutter-sm ml-gutter-md">
              {[
                ["Previous slide", "arrow_back", -1],
                ["Next slide", "arrow_forward", 1],
              ].map(([label, icon, step]) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => go(index + step)}
                  aria-label={label}
                  className="w-11 h-11 rounded-full border border-primary/25 bg-white/70 text-primary flex items-center justify-center backdrop-blur-md hover:bg-primary hover:text-on-primary hover:border-primary transition-colors"
                >
                  <Icon name={icon} size={20} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// The orange and green swoosh along the bottom of the hero, rising to the
// right; below it the page background, so the hero ends in a curve.
function Wave() {
  const band = (y0, y1, y2) =>
    `M0,${y0} C520,${y0} 980,${y1} 1440,${y2} L1440,140 L0,140 Z`;
  return (
    <svg
      viewBox="0 0 1440 140"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 w-full h-14 sm:h-24 lg:h-32"
    >
      <path d={band(116, 84, 0)} className="fill-primary" />
      <path d={band(121, 92, 10)} className="fill-white" />
      <path d={band(125, 99, 17)} className="fill-secondary" />
      <path d={band(133, 117, 50)} className="fill-surface-container-low" />
    </svg>
  );
}

function Slide({ slide: s, active, first, label, reduced }) {
  const photo = Boolean(s.image);
  const hasText = Boolean(s.heading || s.highlight || s.text);
  // With no button, the whole slide is the link.
  const wholeLink = s.link && !s.buttonLabel;
  const zoom = active && !reduced ? "animate-ken-burns" : "";

  const body = (
    <>
      {photo ? (
        <>
          <picture className="absolute inset-0 -z-10 overflow-hidden">
            {s.mobileImage && (
              <source
                media="(max-width: 639px)"
                srcSet={imageUrl(s.mobileImage, 900)}
              />
            )}
            <source
              media="(max-width: 1279px)"
              srcSet={imageUrl(s.image, 1400)}
            />
            <img
              src={imageUrl(s.image, 2200)}
              alt={s.alt}
              fetchPriority={first ? "high" : undefined}
              loading={first ? undefined : "lazy"}
              className={`w-full h-full object-cover ${s.mobileImage ? "" : "object-[78%_center] sm:object-center"} ${zoom}`}
            />
          </picture>
          {hasText && (
            <div className="absolute inset-0 -z-10 bg-linear-to-b from-white from-30% via-white/80 via-50% to-transparent to-75% sm:bg-linear-to-r sm:from-white sm:from-25% sm:via-white/75 sm:via-45% sm:to-transparent sm:to-70%" />
          )}
        </>
      ) : (
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_45%,#ffffff_0%,var(--color-surface-container-low)_45%,var(--color-surface-container-high)_100%)]">
          <div className="absolute -right-24 -top-24 w-[520px] h-[520px] rounded-full border border-primary/10" />
          {s.product && (
            <div className="absolute inset-x-0 bottom-24 h-[34%] sm:inset-y-0 sm:left-auto sm:h-auto sm:w-1/2 flex items-center justify-center px-page-margin">
              {/* biome-ignore lint/performance/noImgElement: Cloudinary-resized image */}
              <img
                src={imageUrl(s.product, 900)}
                alt=""
                fetchPriority={first ? "high" : undefined}
                loading={first ? undefined : "lazy"}
                className={`max-h-full sm:max-h-[72%] w-auto max-w-full object-contain mix-blend-multiply ${zoom}`}
              />
            </div>
          )}
        </div>
      )}

      {hasText && (
        <div className="h-full max-w-7xl mx-auto px-page-margin flex items-start sm:items-center pt-[calc(var(--header-h)+2rem)] sm:pt-(--header-h) sm:pb-16">
          <div
            className={`max-w-2xl flex flex-col items-start gap-gutter-md sm:gap-gutter-lg transition-all duration-700 delay-150 ${
              active ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            {(s.heading || s.highlight) && (
              <div className="flex flex-col items-start gap-gutter-md">
                <h2 className="font-display font-bold text-[34px] leading-[1.05] sm:text-5xl xl:text-[64px] tracking-tight text-balance">
                  {s.heading && (
                    <span className="block text-primary">{s.heading}</span>
                  )}
                  {s.highlight && (
                    <span className="block text-secondary">{s.highlight}</span>
                  )}
                </h2>
                <span className="block h-[3px] w-24 rounded-full bg-primary" />
              </div>
            )}
            {s.text && (
              <p className="font-body font-medium text-base sm:text-xl leading-relaxed max-w-xl text-pretty text-on-surface">
                {s.text}
              </p>
            )}
            {s.buttonLabel && s.link && (
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <Link
                  href={s.link}
                  tabIndex={active ? undefined : -1}
                  className="group inline-flex items-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-secondary text-on-secondary font-body font-semibold text-base sm:text-lg shadow-lg shadow-secondary/30 hover:brightness-110 transition"
                >
                  {s.buttonLabel}
                  <Icon
                    name="arrow_forward"
                    size={20}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
                {s.secondary && (
                  <Link
                    href={s.secondary.href}
                    tabIndex={active ? undefined : -1}
                    className="inline-flex items-center gap-gutter-xs font-body font-semibold text-base text-primary underline-offset-8 hover:underline"
                  >
                    {s.secondary.label}
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
  const className = `absolute inset-0 transition-opacity duration-1000 ease-out ${
    active ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
  }`;
  const a11y = {
    role: "group",
    "aria-roledescription": "slide",
    "aria-label": label,
    "aria-hidden": active ? undefined : true,
  };

  return (
    <div className={className} {...a11y}>
      {body}
      {wholeLink && (
        <Link
          href={s.link}
          tabIndex={active ? undefined : -1}
          aria-label={s.heading || s.highlight || s.alt || "Open"}
          className="absolute inset-0 z-[5]"
        />
      )}
    </div>
  );
}
