import Link from "next/link";

// A slim ticker across the full width: small orange words on the deep green,
// over a faint oscilloscope grid, fading in and out at the edges. CSS only:
// pauses on hover or keyboard focus and stands still for reduced motion.
const WORDS = [
  ["RIGOL", "/products?brand=rigol"],
  ["Oscilloscopes", "/category/oscilloscopes"],
  ["HIOKI", "/products?brand=hioki"],
  ["Multimeters", "/category/multimeters-and-field-testers"],
  ["OWON", "/products?brand=owon"],
  ["Spectrum Analyzers", "/category/spectrum-and-network-analyzers"],
  ["Signal Generators", "/category/signal-generators"],
  ["Power Supplies", "/category/power-supplies-and-electronic-loads"],
  ["Data Loggers", "/category/data-acquisition-and-data-loggers"],
  ["Power Quality", "/category/power-meters-and-power-quality"],
  ["Battery Testing", "/category/component-and-battery-testing"],
  ["Electrical Safety", "/category/electrical-safety-testing"],
  ["Probes & Sensors", "/category/probes-and-sensors"],
  ["Thermal Instruments", "/category/environmental-and-thermal-instruments"],
  ["PCB Testing", "/category/pcb-and-board-testing"],
];

export default function Marquee() {
  return (
    <section
      aria-label="Brands and instruments"
      className="group relative bg-primary border-y border-white/10 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:22px_22px] bg-center"
    >
      <div className="flex overflow-hidden py-gutter-md sm:py-5 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="flex w-max shrink-0 animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none">
          {/* The words twice, so sliding by one copy loops without a gap. */}
          {[false, true].map((copy) => (
            <ul
              key={String(copy)}
              aria-hidden={copy || undefined}
              className="flex shrink-0 items-center"
            >
              {WORDS.map(([word, href]) => (
                <li key={word} className="flex items-center">
                  <Link
                    href={href}
                    tabIndex={copy ? -1 : undefined}
                    className="font-marquee font-semibold uppercase whitespace-nowrap text-[13px] sm:text-sm tracking-[0.22em] text-tertiary hover:text-white transition-colors"
                  >
                    {word}
                  </Link>
                  <SineWave />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

function SineWave() {
  return (
    <svg
      viewBox="0 0 40 20"
      aria-hidden="true"
      className="mx-gutter-lg sm:mx-gutter-xl w-5 h-auto shrink-0 text-white/30"
    >
      <path
        d="M2 10 Q8 0 14 10 T26 10 T38 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
