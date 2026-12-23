import type { Metadata } from "next";
import { Josefin_Sans, Manrope } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { GnLoader } from "@/components/gn/gn-loader";
import { LoadedFlag } from "@/components/loaded-flag";
import { FillDirection } from "@/components/fill-direction";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ClickSoundProvider } from "@/components/ClickSoundProvider";
import { cn } from "@/lib/utils";

const josefin = Josefin_Sans({
  variable: "--font-josefin",
  subsets: ["latin"],
  weight: ["300"],
  display: "swap",
});

// Josefin 400 is only used by box titles, so it gets its own variable and
// is never preloaded.
const josefinRegular = Josefin_Sans({
  variable: "--font-josefin-regular",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

function resolveSiteUrl(): URL {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3004");
  try {
    return new URL(configured);
  } catch {
    return new URL("http://localhost:3004");
  }
}

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: "GN Labs | AI Integration for Business",
  description:
    "GN Labs helps teams design and ship practical AI integrations and automations. Book a consultation to scope your project.",
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", josefin.variable, josefinRegular.variable, manrope.variable, "font-sans")}
    >
      <body className="min-h-dvh bg-ink text-mist">
        <ClickSoundProvider />
        <GnLoader />
        <LoadedFlag />
        <SmoothScroll />
        <FillDirection />
        <div className="flex min-h-dvh flex-col">
          <a href="#main" className="gn-skip">Skip to content</a>
          <SiteNav />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
