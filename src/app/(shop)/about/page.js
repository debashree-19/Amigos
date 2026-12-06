import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";
import { imageUrl } from "@/lib/image-url";
import { getHomeCategories, getStoreCategories } from "@/lib/storefront";

// About Us. Text from the client's "ABOUT US GLOBAL" document; layout from
// design/aboutus.jpeg in the site's colours. Photos are product photos from
// the catalogue until the client sends their own.

export const metadata = {
  title: "About Us",
  description:
    "Amigos Global Solutions Private Limited, Ambala, Haryana: scientific and test & measurement instruments, built on trust since 2022.",
};

// "What We Offer" from the document, each linked to the matching category.
const OFFER = [
  {
    label: "Digital and Mixed Signal Oscilloscopes",
    category: "Oscilloscopes",
  },
  { label: "Spectrum Analysers", category: "Spectrum & Network Analyzers" },
  {
    label: "Signal Generators and Function Generators",
    category: "Signal Generators",
  },
  { label: "Digital Multimeters", category: "Multimeters & Field Testers" },
  { label: "DC Power Supplies", category: "Power Supplies & Electronic Loads" },
  { label: "Electronic Loads", category: "Power Supplies & Electronic Loads" },
  {
    label: "LCR Meters and Impedance Analysers",
    category: "Component & Battery Testing",
  },
  { label: "Power Analysers", category: "Power Meters & Power Quality" },
  {
    label: "Electrical Safety and Testing Instruments",
    category: "Electrical Safety Testing",
  },
  {
    label: "Other Scientific and Industrial Measurement Solutions",
    category: null,
  },
];

const REASONS = [
  {
    icon: "handshake",
    title: "Customer Comes First",
    text: "We believe every customer matters. We listen, understand and work towards finding the right solution for every requirement.",
  },
  {
    icon: "workspace_premium",
    title: "Quality You Can Trust",
    text: "We focus on offering products from recognised manufacturers, helping customers make confident purchasing decisions.",
  },
  {
    icon: "lightbulb",
    title: "Right Product, Right Guidance",
    text: "Choosing the right instrument is important. We aim to assist customers in understanding product features, specifications and applications.",
  },
  {
    icon: "support_agent",
    title: "Commitment Beyond Sales",
    text: "For us, a business relationship does not end with an order. We believe in maintaining communication and supporting our customers throughout their association with us.",
  },
  {
    icon: "diversity_3",
    title: "Relationships That Last",
    text: "The word Amigos means friends. This reflects the spirit behind our company — treating every customer, business associate and partner with respect, warmth and sincerity.",
  },
];

// "Meet Our Leaders": the directors' messages, word for word from the client's
// "directors message 1" and "2" documents. `photo` is a portrait URL; until
// the client sends real portraits each leader gets a name card instead.
const LEADERS = [
  {
    name: ["Sushil", "Bansal"],
    role: "Director",
    photo: null,
    heading: ["Leading with Vision,", "Building with Trust."],
    blocks: [
      "Every great business begins with a vision, but its true success lies in the trust it builds and the value it creates.",
      "At Amigos Global Solutions Private Limited, our vision is to create more than a business. We aspire to create lasting connections with our customers, partners and associates by bringing together quality, reliability and a genuine commitment to excellence.",
      "The incorporation of Amigos Global Solutions Private Limited in 2026 marks an exciting new chapter in our journey. Building upon the foundation established through Amigos Scientific Solutions in 2022, we look forward to embracing new opportunities, exploring emerging technologies and expanding our horizons.",
      "We understand that every customer has unique expectations, and we consider it our responsibility to listen, understand and deliver solutions that create real value. We believe in delivering quality, embracing innovation and fostering lasting partnerships. Every customer relationship is an opportunity to strengthen trust, and every challenge is an opportunity to evolve and grow.",
      "As we move forward, our commitment remains simple: to conduct business with honesty, serve with dedication and grow together with everyone who places their trust in us.",
      "We sincerely thank our customers, business associates and well-wishers for being an integral part of our journey. Your trust inspires us, your support motivates us, and your success remains an important part of our vision.",
    ],
    closing:
      "Together, let us build connections, create possibilities and achieve greater milestones.",
  },
  {
    name: ["Shallu", "Bansal"],
    role: "Director",
    photo: null,
    heading: ["Alone I Can Win.", "Together We Can Conquer."],
    subheading: "Growing Together, Connecting Through Relationships.",
    blocks: [
      "The true strength of a business lies not just in the products it offers, but in the relationships it builds and the trust it earns.",
      "At Amigos Global Solutions Private Limited, I see our company as more than just an organisation. It is a commitment to valuing people, nurturing relationships and creating an environment where every customer and business partner feels confident, respected and appreciated.",
      "I believe that the heart of every successful business lies in its people and the relationships it nurtures. We strive to ensure that everyone associated with us feels valued, respected and confident in being part of our journey.",
      {
        quote:
          "For me, success is not just about reaching milestones; it is about growing together, earning trust and making a positive difference through our work. Our greatest achievement is the confidence people place in us.",
      },
      "I am truly grateful to everyone who becomes a part of our journey. Your trust gives meaning to our efforts and inspires us to keep moving forward. I look forward to building meaningful relationships and creating a future filled with shared opportunities and possibilities.",
    ],
    closing: "Because the best journeys are those we grow through together.",
  },
];

export default async function AboutPage() {
  const [photos, categories] = await Promise.all([
    getHomeCategories(),
    getStoreCategories(),
  ]);
  const photoOf = (name) => photos.find((c) => c.name === name)?.image ?? null;
  const hrefOf = (name) => {
    const c = name && categories.find((x) => x.name === name && x.level === 1);
    return c ? `/category/${c.path}` : "/products";
  };

  return (
    <>
      {/* Hero: the navbar floats over the top of the banner photo */}
      <section className="relative isolate overflow-hidden bg-primary -mt-(--header-h)">
        <picture className="absolute inset-0 -z-10">
          <source
            media="(max-width: 639px)"
            srcSet="/banner/about-us-mobile.webp"
          />
          <source
            media="(max-width: 1279px)"
            srcSet="/banner/about-us-md.webp"
          />
          <img
            src="/banner/about-us.webp"
            alt=""
            fetchPriority="high"
            className="w-full h-full object-cover object-right"
          />
        </picture>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-b from-primary/90 via-primary/75 to-primary/20 sm:bg-linear-to-r sm:from-primary/70 sm:via-primary/25 sm:to-transparent sm:to-60%"
        />
        <div className="max-w-7xl mx-auto px-page-margin pt-[calc(var(--header-h)+3rem)] pb-28 sm:pb-32 lg:pb-40 lg:pt-[calc(var(--header-h)+5rem)]">
          <div className="max-w-2xl flex flex-col items-start gap-gutter-md">
            <span className="px-gutter-md py-gutter-xs rounded-md bg-secondary text-on-secondary font-headline text-title-lg uppercase tracking-wide">
              About Us
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg">
              <span className="block text-white">
                A New Identity. A Stronger Vision.
              </span>
              <span className="block text-tertiary">
                A Commitment to Trust.
              </span>
            </h1>
            <span
              aria-hidden="true"
              className="w-24 h-1 rounded-full bg-white"
            />
            <p className="font-body text-[17px] leading-7 text-white/90 max-w-prose">
              Every successful business is built on trust, dedication and the
              desire to make a difference.
            </p>
            <p className="font-label text-label-lg text-tertiary uppercase tracking-wider">
              Together we thrive!
            </p>
            <a
              href="#our-story"
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary font-label text-label-lg shadow-md hover:opacity-90"
            >
              Explore Our Story
              <Icon name="arrow_forward" className="text-title-md" />
            </a>
          </div>
        </div>
        <Wave />
      </section>

      {/* Our Story */}
      <section
        id="our-story"
        className="scroll-mt-40 max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5">
            <Photo
              src={photoOf("Signal Generators")}
              icon="science"
              className="aspect-[4/3] bg-surface-container-low"
              width={700}
            />
          </div>
          <div className="lg:col-span-7 flex flex-col gap-gutter-md font-body text-[17px] leading-7 text-on-surface">
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg text-primary">
              Our Story
            </h2>
            <p>
              Our journey in the scientific and measurement instrumentation
              industry began with <strong>Amigos Scientific Solutions</strong>,
              incorporated in <strong>2022</strong>. With a commitment to
              quality products, dependable solutions and meaningful customer
              relationships, we established our foundation in this specialised
              industry.
            </p>
            <p>
              In <strong>2026</strong>, taking our vision forward, we
              incorporated{" "}
              <strong>Amigos Global Solutions Private Limited</strong> — a new
              corporate identity representing our aspirations for growth,
              innovation and expanding opportunities.
            </p>
            <p>
              While our name and corporate identity have evolved, our commitment
              remains the same: understanding customer needs, delivering quality
              solutions and building relationships that stand the test of time.
            </p>
            <p>
              We believe that true success is not measured only by business
              growth, but also by the trust we earn and the value we create for
              our customers.
            </p>
          </div>
        </div>

        {/* Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center">
          <ol className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg relative">
            <Milestone
              icon="handshake"
              year="2022"
              name="Amigos Scientific Solutions"
              tone="secondary"
            />
            <Milestone
              icon="rocket_launch"
              year="2026"
              name="Amigos Global Solutions Private Limited"
              tone="primary"
            />
          </ol>
          <p className="md:col-span-4 md:border-l md:border-outline-variant md:pl-gutter-lg font-headline text-headline-md italic text-primary">
            Building on our experience,{" "}
            <span className="text-secondary">for a bigger tomorrow.</span>
          </p>
        </div>
      </section>

      {/* Let's grow together */}
      <section className="bg-secondary-container border-y border-outline-variant">
        <div className="max-w-4xl mx-auto px-page-margin py-section flex flex-col items-center gap-gutter-md text-center">
          <p className="font-label text-label-lg text-secondary uppercase tracking-widest">
            Let&apos;s grow together!
          </p>
          <h2 className="font-display text-display-lg-mobile lg:text-headline-lg text-primary">
            Building Trust. Connecting Technology. Empowering Progress.
          </h2>
          <div className="flex flex-col gap-gutter-md font-body text-[17px] leading-7 text-on-secondary-container text-left sm:text-center">
            <p>
              At Amigos Global Solutions Private Limited, we believe that every
              great discovery, innovation and technological advancement begins
              with the right tools and the right people.
            </p>
            <p>
              Our journey is built around a simple belief: business is not just
              about supplying products; it is about building relationships,
              understanding needs and delivering solutions that make a
              difference.
            </p>
            <p>
              Based in Ambala, Haryana, we aim to bridge the gap between
              advanced technology and the people who use it. We work to help
              industries, educational institutions, laboratories, researchers
              and professionals find the right equipment to support their work,
              improve efficiency and achieve greater accuracy.
            </p>
            <p>
              With a focus on quality, reliability and customer satisfaction, we
              strive to make advanced technology accessible through trusted
              products, professional guidance and dependable service.
            </p>
          </div>
        </div>
      </section>

      {/* Who We Are + Why Choose Amigos */}
      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        <div className="rounded-lg border border-outline-variant bg-surface-container-low shadow-sm overflow-hidden flex flex-col">
          <TabTitle>Who We Are</TabTitle>
          <div className="p-gutter-lg grid grid-cols-1 sm:grid-cols-5 gap-gutter-lg items-center flex-1">
            <div className="sm:col-span-3 flex flex-col gap-gutter-sm font-body text-body-md text-on-surface">
              <p>
                Based in Ambala, Haryana, we are more than just a supplier of
                scientific and measurement instruments. We see ourselves as a
                trusted partner in our customers&apos; journey towards
                innovation, precision and growth.
              </p>
              <p>
                Our approach is built on understanding every customer&apos;s
                unique requirements and recommending suitable products that
                deliver value, performance and reliability.
              </p>
              <p>
                From individual instruments to broader equipment requirements,
                we aim to make the purchasing experience smooth, transparent and
                dependable.
              </p>
            </div>
            <Photo
              src={photoOf("Multimeters & Field Testers")}
              icon="speed"
              className="sm:col-span-2 aspect-square bg-surface"
              width={500}
            />
          </div>
        </div>

        <div className="rounded-lg border border-outline-variant bg-surface shadow-sm overflow-hidden flex flex-col">
          <TabTitle>Why Choose Amigos?</TabTitle>
          <ul className="p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg flex-1">
            {REASONS.map((r, i) => (
              <li
                key={r.title}
                className={`flex gap-gutter-md ${i === REASONS.length - 1 ? "sm:col-span-2" : ""}`}
              >
                <Icon
                  name={r.icon}
                  size={40}
                  className="text-secondary shrink-0"
                />
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-primary">
                    {r.title}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {r.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What We Offer */}
      <section className="bg-surface-container-low border-y border-outline-variant">
        <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <h2 className="font-display text-display-lg-mobile lg:text-headline-lg text-primary">
              What We Offer
            </h2>
            <p className="font-body text-[17px] leading-7 text-on-surface">
              Our product portfolio covers a wide range of scientific,
              electronic and industrial test and measurement equipment,
              including:
            </p>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {OFFER.map((o) => (
              <li key={o.label}>
                <Link
                  href={hrefOf(o.category)}
                  className="h-full flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-md rounded-md bg-surface border border-outline-variant font-label text-label-lg text-on-surface hover:border-secondary hover:text-secondary"
                >
                  <span className="flex items-center gap-gutter-sm">
                    <Icon
                      name="check_circle"
                      className="text-title-lg text-secondary"
                    />
                    {o.label}
                  </span>
                  <Icon
                    name="chevron_right"
                    className="text-title-md text-secondary"
                  />
                </Link>
              </li>
            ))}
          </ul>
          <p className="font-body text-[17px] leading-7 text-on-surface">
            We work with recognised brands, including <strong>RIGOL</strong> and{" "}
            <strong>Hioki</strong>, to bring reliable measurement technology to
            our customers.
          </p>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <VisionCard icon="visibility" title="Our Vision">
          Driven by the vision to set new benchmarks in the scientific
          instruments industry, we aim to be the forefront choice for
          researchers, engineers, and professionals seeking excellence in their
          measurements. We strive to foster a culture of continuous improvement
          and customer satisfaction, ensuring that your experience with Amigos
          Global Solutions exceeds expectations.
        </VisionCard>
        <VisionCard icon="flag" title="Our Mission">
          At Amigos Global Solutions, our mission is to empower scientific
          endeavors by delivering unparalleled tools that meet the highest
          standards of accuracy and reliability. We understand the critical role
          that precision instruments play in your research and industry
          applications, and we are committed to ensuring that you have access to
          the best technology available.
        </VisionCard>
      </section>

      {/* Philosophy */}
      <section className="max-w-5xl mx-auto px-page-margin pb-section">
        <figure className="rounded-lg bg-secondary-container border-l-8 border-secondary p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-label text-label-lg text-secondary uppercase tracking-widest">
            Our Philosophy
          </h2>
          <blockquote className="font-headline text-headline-md text-primary">
            We don&apos;t believe in simply selling instruments. We believe in
            helping people measure better, work smarter and move forward with
            confidence.
          </blockquote>
          <p className="font-body text-[17px] leading-7 text-on-secondary-container">
            Every customer interaction is an opportunity to build trust. Every
            successful delivery is a promise fulfilled. And every relationship
            is a step towards growing together.
          </p>
          <figcaption className="font-title text-title-md text-on-secondary-container">
            Amigos Global Solutions Private Limited — More Than Business, A
            Relationship Built on Trust.
          </figcaption>
        </figure>
      </section>

      {/* Closing banner */}
      <section className="relative overflow-hidden bg-primary text-on-primary">
        <div aria-hidden="true" className="h-2 bg-secondary" />
        <div className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center">
          <div className="hidden md:block md:col-span-2 text-tertiary">
            <Icon name="public" size={120} />
          </div>
          <p className="md:col-span-6 font-headline text-headline-md lg:text-headline-lg italic">
            Our vision is global. Our approach is personal. Our commitment is
            built on trust.
          </p>
          <p className="md:col-span-4 md:border-l md:border-primary-container md:pl-gutter-lg font-headline text-headline-md text-center md:text-left">
            Welcome to{" "}
            <span className="text-tertiary">
              Amigos Global Solutions Private Limited
            </span>
          </p>
        </div>
      </section>

      {/* Contact */}
      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <h2 className="font-display text-display-lg-mobile lg:text-headline-lg text-primary">
            Let&apos;s Connect and Grow Together!
          </h2>
          <p className="font-body text-[17px] leading-7 text-on-surface">
            Whether you are looking for a specific scientific instrument, need
            assistance selecting the right equipment or have a business enquiry,
            our team would be happy to hear from you.
          </p>
          <p className="font-body text-[17px] leading-7 text-on-surface">
            For product enquiries, quotations, bulk requirements, institutional
            purchases and business associations, please contact us by phone or
            email.
          </p>
          <Link
            href="/contact"
            className="self-start inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary font-label text-label-lg shadow-md hover:opacity-90"
          >
            Send an Enquiry
            <Icon name="arrow_forward" className="text-title-md" />
          </Link>
        </div>
        <address className="lg:col-span-5 not-italic rounded-lg bg-secondary-container border-2 border-secondary p-gutter-lg flex flex-col gap-gutter-md">
          <h3 className="font-headline text-headline-md text-on-secondary-container">
            Get in Touch
          </h3>
          <ContactLine icon="business">{site.legalName}</ContactLine>
          {site.phone && (
            <ContactLine icon="call">
              <a href={`tel:${site.phone}`} className="hover:text-secondary">
                {site.phone}
              </a>
              {site.whatsapp && (
                <>
                  {" · "}
                  <a
                    href={`https://wa.me/${site.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-secondary"
                  >
                    WhatsApp
                  </a>
                </>
              )}
            </ContactLine>
          )}
          {site.email && (
            <ContactLine icon="mail">
              <a
                href={`mailto:${site.email}`}
                className="hover:text-secondary break-all"
              >
                {site.email}
              </a>
            </ContactLine>
          )}
          <ContactLine icon="location_on">
            {site.address.line1}, {site.address.city}, {site.address.state} –{" "}
            {site.address.pincode}, {site.address.country}
          </ContactLine>
        </address>
      </section>

      {/* Meet Our Leaders */}
      <section
        id="leaders"
        className="relative bg-surface-container-low border-t border-outline-variant"
      >
        <div aria-hidden="true" className="h-1.5 bg-secondary" />
        <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-16 lg:gap-24">
          <header className="flex flex-col items-center text-center gap-gutter-sm">
            <h2 className="font-display text-display-lg-mobile lg:text-display-lg">
              <span className="text-primary">Meet Our </span>
              <span className="text-secondary">Leaders</span>
            </h2>
            <span
              aria-hidden="true"
              className="w-24 h-1 rounded-full bg-primary"
            />
            <p className="font-body text-[17px] leading-7 text-on-surface-variant max-w-xl">
              The people behind our vision, values and commitment.
            </p>
          </header>

          {LEADERS.map((l, i) => (
            <Leader key={l.name.join(" ")} leader={l} flip={i % 2 === 1} />
          ))}

          <p className="font-headline text-headline-md italic text-center text-primary">
            Thank you for being a part of our journey.{" "}
            <span className="text-secondary">
              We look forward to growing together.
            </span>
          </p>
        </div>
      </section>
    </>
  );
}

// One director: a portrait (or name card) beside their message. The card
// stays in view while the message scrolls on wide screens; every other
// leader sits on the right.
function Leader({ leader: l, flip }) {
  const fullName = l.name.join(" ");
  return (
    <article className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-16 items-start">
      <div
        className={`lg:col-span-4 lg:sticky lg:top-36 ${flip ? "lg:order-2" : ""}`}
      >
        <div
          className={`relative isolate overflow-hidden rounded-lg bg-primary ${
            // A portrait needs room; the name card on its own stays compact.
            l.photo ? "aspect-[4/5]" : ""
          } shadow-lg border-b-8 border-secondary bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:24px_24px]`}
        >
          {l.photo ? (
            // biome-ignore lint/performance/noImgElement: Cloudinary-resized portrait
            <img
              src={imageUrl(l.photo, 700)}
              alt={fullName}
              loading="lazy"
              className="absolute inset-0 -z-10 w-full h-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="absolute -top-10 -right-2 font-display text-[260px] leading-none text-white/[0.06] select-none"
            >
              &ldquo;
            </span>
          )}
          <div
            className={`p-gutter-xl flex flex-col items-start gap-gutter-sm ${
              l.photo
                ? "absolute inset-x-0 bottom-0 bg-linear-to-t from-primary via-primary/80 to-transparent pt-24"
                : "relative pt-16"
            }`}
          >
            <span className="px-gutter-sm py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm uppercase tracking-wider">
              {l.role}
            </span>
            <p className="font-display text-[44px] leading-[1.05]">
              <span className="block text-white">{l.name[0]}</span>
              <span className="block text-tertiary">{l.name[1]}</span>
            </p>
            <p className="font-body text-body-md text-primary-container">
              {site.legalName}
            </p>
          </div>
        </div>
      </div>

      <div
        className={`lg:col-span-8 flex flex-col gap-gutter-lg ${flip ? "lg:order-1" : ""}`}
      >
        <div className="flex flex-col items-start gap-gutter-md">
          <span className="inline-flex items-center gap-gutter-sm font-label text-label-lg text-secondary uppercase tracking-widest">
            <Icon name="format_quote" size={22} />
            Message from the Director
          </span>
          <h3 className="font-display text-display-lg-mobile lg:text-[40px] lg:leading-[1.15]">
            <span className="block text-primary">{l.heading[0]}</span>
            <span className="block text-secondary">{l.heading[1]}</span>
          </h3>
          {l.subheading && (
            <p className="font-headline text-headline-md italic text-on-surface-variant">
              {l.subheading}
            </p>
          )}
          <span
            aria-hidden="true"
            className="w-24 h-1 rounded-full bg-primary"
          />
        </div>

        <div className="flex flex-col gap-gutter-md font-body text-[17px] leading-7 text-on-surface max-w-3xl">
          {l.blocks.map((b) =>
            typeof b === "string" ? (
              <p key={b}>{b}</p>
            ) : (
              <blockquote
                key={b.quote}
                className="my-gutter-sm rounded-lg bg-secondary-container border-l-8 border-secondary p-gutter-lg font-headline text-headline-md text-primary"
              >
                {b.quote}
              </blockquote>
            ),
          )}
        </div>

        <p className="max-w-3xl md:border-l-4 md:border-secondary md:pl-gutter-lg font-headline text-headline-md italic text-primary">
          {l.closing}
        </p>

        <footer className="flex items-center gap-gutter-md pt-gutter-md border-t border-outline-variant max-w-3xl">
          <span className="w-12 h-12 shrink-0 rounded-full bg-primary text-tertiary flex items-center justify-center">
            <Icon name="draw" size={24} />
          </span>
          <span className="flex flex-col">
            <span className="font-body text-body-md text-on-surface-variant">
              Warm regards,
            </span>
            <span className="font-display text-headline-md text-primary">
              {fullName}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {l.role}, {site.legalName}
            </span>
          </span>
        </footer>
      </div>
    </article>
  );
}

function Photo({ src, icon, className = "", width, priority }) {
  return (
    <div
      className={`rounded-lg border border-outline-variant overflow-hidden flex items-center justify-center p-gutter-md ${className}`}
    >
      {src ? (
        // biome-ignore lint/performance/noImgElement: Cloudinary-resized photo
        <img
          src={imageUrl(src, width)}
          alt=""
          fetchPriority={priority ? "high" : undefined}
          className="max-h-full max-w-full object-contain"
        />
      ) : (
        <Icon name={icon} size={96} className="text-outline" />
      )}
    </div>
  );
}

// The orange-and-teal swoosh along the bottom of the hero.
function Wave() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className="absolute bottom-0 left-0 w-full h-16 lg:h-20"
    >
      <path
        d="M0 70 C 360 20, 900 100, 1440 10 L1440 90 L0 90 Z"
        className="fill-primary"
      />
      <path
        d="M0 82 C 420 40, 960 110, 1440 30 L1440 90 L0 90 Z"
        className="fill-secondary"
      />
      <path
        d="M0 90 C 480 60, 1000 115, 1440 55 L1440 90 Z"
        className="fill-surface"
      />
    </svg>
  );
}

function Milestone({ icon, year, name, tone }) {
  return (
    <li className="flex items-center gap-gutter-md">
      <span
        className={`w-20 h-20 rounded-full flex items-center justify-center shrink-0 shadow-md ${
          tone === "primary"
            ? "bg-primary text-on-primary"
            : "bg-secondary text-on-secondary"
        }`}
      >
        <Icon name={icon} size={40} />
      </span>
      <span className="flex flex-col">
        <span
          className={`font-display text-display-lg-mobile tabular-nums ${tone === "primary" ? "text-primary" : "text-secondary"}`}
        >
          {year}
        </span>
        <span className="font-title text-title-md text-on-surface">{name}</span>
        <span className="font-body text-body-md text-on-surface-variant">
          Incorporated
        </span>
      </span>
    </li>
  );
}

function TabTitle({ children }) {
  return (
    <h2 className="self-start mt-gutter-md px-gutter-lg py-gutter-xs rounded-r-full bg-primary text-on-primary font-headline text-headline-md">
      {children}
    </h2>
  );
}

function VisionCard({ icon, title, children }) {
  return (
    <div className="rounded-lg bg-primary text-on-primary p-gutter-xl flex flex-col gap-gutter-md shadow-md border-b-4 border-secondary">
      <span className="w-14 h-14 rounded-full bg-secondary text-on-secondary flex items-center justify-center">
        <Icon name={icon} size={28} />
      </span>
      <h2 className="font-display text-headline-lg">{title}</h2>
      <p className="font-body text-[17px] leading-7 text-primary-container">
        {children}
      </p>
    </div>
  );
}

function ContactLine({ icon, children }) {
  return (
    <p className="flex items-start gap-gutter-sm font-body text-body-md text-on-secondary-container">
      <Icon name={icon} className="text-title-lg text-secondary shrink-0" />
      <span>{children}</span>
    </p>
  );
}
