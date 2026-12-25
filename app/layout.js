import { Noto_Sans_Gujarati, Noto_Serif_Gujarati } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Stage from "@/components/three/Stage";
import { palette } from "@/lib/designTokens";
import siteContent from "@/lib/siteContent";

/* Both are variable fonts, so one file covers every weight. */
const notoSerifGujarati = Noto_Serif_Gujarati({
  subsets: ["gujarati"],
  variable: "--font-noto-serif-gujarati",
  display: "swap",
});

const notoSansGujarati = Noto_Sans_Gujarati({
  subsets: ["gujarati"],
  variable: "--font-noto-sans-gujarati",
  display: "swap",
});

const { meta, nav } = siteContent;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata = {
  title: meta.title,
  description: meta.description,
  ...(siteUrl && { metadataBase: new URL(siteUrl) }),
  openGraph: {
    title: meta.title,
    description: meta.description,
    locale: "gu_IN",
    type: "website",
    ...(meta.ogImage && { images: [{ url: meta.ogImage }] }),
  },
};

export const viewport = {
  themeColor: palette.ivory,
  colorScheme: "light",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="gu"
      className={`${notoSerifGujarati.variable} ${notoSansGujarati.variable}`}
    >
      <body>
        <a
          href="#main"
          className="fixed left-4 top-4 z-60 -translate-y-24 rounded-full bg-maroon px-6 py-3 text-ivory focus:translate-y-0"
        >
          {nav.skipToContent}
        </a>
        <SmoothScroll />
        <Stage />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
