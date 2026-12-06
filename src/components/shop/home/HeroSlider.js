"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { imageUrl } from "@/lib/image-url";

// Full-width hero slides that change every 5 seconds (the progress bar's CSS
// animation ends → next slide). Pauses on hover, keyboard focus, a hidden tab
// or the pause button; no autoplay for people who ask for reduced motion.
//
// A slide is either an admin banner (`image`: a full photo under white text)
// or a built-in one (`product`: a product cut-out on a light studio backdrop).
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
      className="relative isolate overflow-hidden bg-primary text-on-primary"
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
      <div className="relative h-[620px] sm:h-[520px] lg:h-[600px] xl:h-[640px]">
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

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-20">
          <div className="max-w-7xl mx-auto px-page-margin pb-gutter-xl lg:pb-16 flex items-end justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play slides" : "Pause slides"}
                className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md transition-colors ${
                  slides[index].image
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "bg-primary/10 text-primary hover:bg-primary/20"
                }`}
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
                      className={`group flex flex-col items-start gap-1.5 py-gutter-xs font-mono text-label-sm tabular-nums ${
                        slides[index].image ? "text-white" : "text-primary"
                      }`}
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
                      <span
                        className={`relative block h-0.5 w-10 sm:w-16 overflow-hidden rounded-full ${
                          slides[index].image ? "bg-white/30" : "bg-primary/20"
                        }`}
                      >
                        {i === index && (
                          <span
                            key={index}
                            onAnimationEnd={() => go(index + 1)}
                            className="absolute inset-0 origin-left bg-tertiary animate-slide-progress"
                            style={{
                              animationPlayState: running
                                ? "running"
                                : "paused",
                              ...(reduced && { transform: "scaleX(1)" }),
                            }}
                          />
                        )}
                        {i < index && (
                          <span
                            className={`absolute inset-0 ${
                              slides[index].image
                                ? "bg-white/70"
                                : "bg-primary/50"
                            }`}
                          />
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="hidden sm:flex items-center gap-gutter-sm">
              {[
                ["Previous slide", "arrow_back", -1],
                ["Next slide", "arrow_forward", 1],
              ].map(([label, icon, step]) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => go(index + step)}
                  aria-label={label}
                  className={`w-12 h-12 rounded-full border flex items-center justify-center backdrop-blur-md transition-colors ${
                    slides[index].image
                      ? "border-white/40 text-white hover:bg-white hover:text-primary"
                      : "border-primary/30 text-primary hover:bg-primary hover:text-on-primary"
                  }`}
                >
                  <Icon name={icon} size={22} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Slide({ slide: s, active, first, label, reduced }) {
  const photo = Boolean(s.image);
  const hasText = Boolean(s.heading || s.text);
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
            <div className="absolute inset-0 -z-10 bg-linear-to-b sm:bg-linear-to-r from-primary/85 via-primary/40 to-transparent" />
          )}
          <div className="absolute inset-x-0 bottom-0 h-40 -z-10 bg-linear-to-t from-black/40 to-transparent" />
        </>
      ) : (
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_45%,#ffffff_0%,var(--color-surface-container-low)_45%,var(--color-surface-container-high)_100%)]">
          <div className="absolute -right-24 -top-24 w-[520px] h-[520px] rounded-full border border-primary/10" />
          <div className="absolute right-24 bottom-[-180px] w-[420px] h-[420px] rounded-full bg-secondary/10 blur-3xl" />
          {s.product && (
            <div className="absolute inset-x-0 bottom-20 h-[36%] sm:inset-y-0 sm:left-auto sm:h-auto sm:w-1/2 flex items-center justify-center px-page-margin">
              {/* biome-ignore lint/performance/noImgElement: Cloudinary-resized image */}
              <img
                src={imageUrl(s.product, 900)}
                alt=""
                fetchPriority={first ? "high" : undefined}
                loading={first ? undefined : "lazy"}
                className={`max-h-full sm:max-h-[78%] w-auto max-w-full object-contain mix-blend-multiply ${zoom}`}
              />
            </div>
          )}
        </div>
      )}

      {hasText && (
        <div className="h-full max-w-7xl mx-auto px-page-margin flex items-start sm:items-center pt-gutter-xl sm:pt-0">
          <div
            className={`max-w-xl flex flex-col items-start gap-gutter-md sm:gap-gutter-lg transition-all duration-700 delay-150 ${
              active ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            {s.eyebrow && (
              <span className="inline-flex items-center gap-gutter-sm font-label text-label-lg uppercase tracking-[0.18em] text-secondary">
                <span className="h-px w-8 bg-secondary" />
                {s.eyebrow}
              </span>
            )}
            {s.heading && (
              <h2
                className={`font-display font-bold text-[34px] leading-[1.05] sm:text-5xl xl:text-6xl tracking-tight text-balance ${
                  photo ? "text-white" : "text-primary"
                }`}
              >
                {s.heading}
              </h2>
            )}
            {s.text && (
              <p
                className={`font-body text-base sm:text-lg leading-relaxed max-w-lg text-pretty ${
                  photo ? "text-white/85" : "text-on-surface-variant"
                }`}
              >
                {s.text}
              </p>
            )}
            {s.buttonLabel && s.link && (
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <Link
                  href={s.link}
                  tabIndex={active ? undefined : -1}
                  className="group inline-flex items-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-secondary text-on-secondary font-label text-label-lg uppercase tracking-wider shadow-lg shadow-secondary/30 hover:brightness-110 transition"
                >
                  {s.buttonLabel}
                  <Icon
                    name="arrow_forward"
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
                {s.secondary && (
                  <Link
                    href={s.secondary.href}
                    tabIndex={active ? undefined : -1}
                    className={`inline-flex items-center gap-gutter-xs font-label text-label-lg uppercase tracking-wider underline-offset-8 hover:underline ${
                      photo ? "text-white" : "text-primary"
                    }`}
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
          aria-label={s.heading || s.alt || "Open"}
          className="absolute inset-0 z-[5]"
        />
      )}
    </div>
  );
}
