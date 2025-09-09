// app/layout.tsx
import { getGeneralSettings } from "@/lib/getGeneralSettings";
import "./globals.css";
import type { Metadata } from "next";
import ClientWrapper from "./ClientWrapper";
import Script from "next/script";

export const metadata: Metadata = {
  title: "فروشگاه لوازم‌التحریر، اسباب‌بازی، خنزل‌پنزل و کتاب | اینطوریاس",
  description: "توی اینطوریاس از لوازم‌التحریر روز تا اسباب‌بازی‌های متنوع، خنزل‌پنزل‌های بامزه و کتاب‌های منتخب پیدا می‌کنی. قیمت منصفانه، تنوع زیاد، ارسال سریع و پشتیبانی دوست‌داشتنی.",
  keywords: "لوازم‌التحریر, اسباب‌بازی, خنزل‌پنزل, اکسسوری, دکوری, کتاب, دفتر, خودکار, هدیه, خرید آنلاین",
  openGraph: {
    type: "website",
    siteName: "اینطوریاس",
    title: "فروشگاه لوازم‌التحریر، اسباب‌بازی، خنزل‌پنزل و کتاب | اینطوریاس",
    description: "از لوازم‌التحریر و اسباب‌بازی تا خرده‌ریزهای فانتزی و کتاب‌های منتخب؛ تنوع بالا و ارسال سریع.",
    url: "https://intorias.com/",
    images: ["https://intorias.com/logo.svg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "فروشگاه لوازم‌التحریر، اسباب‌بازی، خنزل‌پنزل و کتاب | اینطوریاس",
    description: "خرید راحت با قیمت منصفانه، تنوع زیاد و ارسال سریع.",
    images: ["https://intorias.com/logo.svg"],
  },
  alternates: {
    canonical: "https://intorias.com/",
  },
};
  
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getGeneralSettings();

  return (
    <html lang="fa" dir="rtl" cz-shortcut-listen="true">
      <body>
        {/* JSON-LD سایت */}
        <Script type="application/ld+json" id="store-jsonld" strategy="afterInteractive">
          {`
          {
            "@context": "https://schema.org",
            "@type": ["Store","BookStore","ToyStore"],
            "name": "اینطوریاس",
            "url": "https://intorias.com/",
            "logo": "https://intorias.com/logo.svg",
            "sameAs": [],
            "potentialAction": {
              "@type": "SearchAction",
              "target": "https://intorias.com/search/{query}",
              "query-input": "required name=query"
            }
          }
          `}
        </Script>

        <ClientWrapper settings={settings}>{children}</ClientWrapper>
      </body>
    </html>
  );
}
