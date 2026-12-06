import Link from "next/link";

// Two rows of big orange words sliding in opposite directions across a
// slightly tilted band. Words alternate solid and outlined, with a small sine
// wave between them. CSS only: pauses on hover or keyboard focus and stands
// still for people who ask for reduced motion.
const ROWS = [
  [
    ["RIGOL", "/products?brand=rigol"],
    ["Oscilloscopes", "/category/oscilloscopes"],
    ["HIOKI", "/products?brand=hioki"],
    ["Multimeters", "/category/multimeters-and-field-testers"],
    ["OWON", "/products?brand=owon"],
    ["Spectrum Analyzers", "/category/spectrum-and-network-analyzers"],
    ["Signal Generators", "/category/signal-generators"],
    ["Power Supplies", "/category/power-supplies-and-electronic-loads"],
  ],
  [
    ["Data Loggers", "/category/data-acquisition-and-data-loggers"],
    ["Power Quality", "/category/power-meters-and-power-quality"],
    ["Battery Testing", "/category/component-and-battery-testing"],
    ["Electrical Safety", "/category/electrical-safety-testing"],
    ["Probes & Sensors", "/category/probes-and-sensors"],
    ["Thermal Instruments", "/category/environmental-and-thermal-instruments"],
    ["Electronic Loads", "/category/power-supplies-and-electronic-loads"],
    ["PCB Testing", "/category/pcb-and-board-testing"],
  ],
];

export default function Marquee() {
  return (
    <section
      aria-label="Brands and instruments"
      className="overflow-hidden py-16 sm:py-20"
    >
      <div className="group -mx-[5%] w-[110%] -rotate-2 bg-surface border-y-2 border-primary shadow-[0_20px_50px_-30px_rgba(0,55,64,0.45)]">
        <Row words={ROWS[0]} reverse={false} />
        <div className="h-px bg-primary/15" />
        <Row words={ROWS[1]} reverse />
      </div>
    </section>
  );
}

function Row({ words, reverse }) {
  return (
    <div className="flex overflow-hidden py-gutter-md sm:py-gutter-lg">
      <div
        className={`flex w-max shrink-0 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
      >
        {/* The words twice, so sliding by one copy loops without a gap. */}
        {[false, true].map((copy) => (
          <ul
            key={String(copy)}
            aria-hidden={copy || undefined}
            className="flex shrink-0 items-center"
          >
            {words.map(([word, href], i) => (
              <li key={word} className="flex items-center">
                <Link
                  href={href}
                  tabIndex={copy ? -1 : undefined}
                  className={`font-marquee font-bold uppercase whitespace-nowrap text-[30px] sm:text-5xl lg:text-[64px] leading-none tracking-wide transition-colors ${
                    // Alternate solid and outlined; the second row starts outlined.
                    (i + (reverse ? 1 : 0)) % 2 === 0
                      ? "text-secondary hover:text-primary"
                      : "hollow-text hover:text-secondary"
                  }`}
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
  );
}

function SineWave() {
  return (
    <svg
      viewBox="0 0 40 20"
      aria-hidden="true"
      className="mx-gutter-md sm:mx-gutter-lg w-8 sm:w-12 h-auto shrink-0 text-secondary"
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
