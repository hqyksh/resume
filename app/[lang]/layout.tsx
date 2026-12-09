import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer";
import ModalWrapper from "@/components/modal-wrapper";
import { ThemeProvider } from "next-themes"
import { getDictionary } from "@/dictionaries";
import ProgressBarProvider from "@/components/ProgressBarProvider";
import { Analytics } from "@vercel/analytics/next"
import {
  buildSiteJsonLd,
  buildSiteMetadata,
  normalizeLocale,
  stringifyJsonLd,
} from "@/lib/seo";
import "../globals.css";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 展示用衬线字体：仅用于站点名与 hero 主标题
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildSiteMetadata(normalizeLocale(lang));
}

export default async function RootLayout({
  children,
  modal,
  params
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params as { lang: 'en' | 'zh' };
  const dict = await getDictionary(lang as 'en' | 'zh');
  const jsonLd = buildSiteJsonLd(normalizeLocale(lang));

  return (
    <html lang={lang} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: stringifyJsonLd(jsonLd) }}
        />
        <ThemeProvider 
          attribute="class"
          defaultTheme="light" 
          enableSystem
          disableTransitionOnChange
        >
          <ProgressBarProvider />
          <Navbar dict={dict} />
          <main>
            <div className="pt-[57px] lg:pt-[77px] text-white">
              {children}
              <ModalWrapper modal={modal} />
            </div>
          </main>
          <Footer dict={dict} />
        </ThemeProvider>
        <Analytics/>
      </body>
    </html>
  );
}
