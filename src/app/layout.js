import {
  Afacad_Flux,
  Instrument_Sans,
  Source_Code_Pro,
  Unbounded,
} from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const afacadFlux = Afacad_Flux({
  variable: "--font-afacad-flux",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["600"],
});

// Only the home page marquee uses it, so other pages don't preload it.
const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["700"],
  preload: false,
});

export const metadata = {
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${afacadFlux.variable} ${instrumentSans.variable} ${sourceCodePro.variable} ${unbounded.variable} h-full antialiased`}
    >
      <head>
        {/* Icon font used throughout the designs; next/font does not ship Material Symbols. */}
        <link
          rel="stylesheet"
          // biome-ignore lint/suspicious/useGoogleFontDisplay: an icon font must block, or icon names flash as text
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,400,0..1,0&display=block"
        />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-on-surface font-body">
        {children}
      </body>
    </html>
  );
}
