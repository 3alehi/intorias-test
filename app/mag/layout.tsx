import Navbar from "@/components/Mag/Navbar";
import React from "react";
import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
	title: "بلاگ اینطوریاس | مجله لوازم‌التحریر، اسباب‌بازی، خنزل‌پنزل و کتاب",
	description:
		"بلاگ اینطوریاس؛ جایی برای ایده‌های خلاقانه، راهنمای خرید لوازم‌التحریر، معرفی کتاب، بررسی اسباب‌بازی‌ها و خنزل‌پنزل‌های بامزه. آموزش، سرگرمی و الهام برای همه.",
	keywords: [
		"بلاگ لوازم‌التحریر",
		"بلاگ اسباب‌بازی",
		"بلاگ کتاب",
		"مجله آنلاین",
		"اینطوریاس",
		"خنزل‌پنزل",
		"معرفی کتاب",
		"ایده خلاقانه",
	],
	openGraph: {
		type: "website",
		siteName: "بلاگ اینطوریاس",
		title: "بلاگ اینطوریاس | مجله لوازم‌التحریر، اسباب‌بازی، خنزل‌پنزل و کتاب",
		description:
			"راهنمای خرید، ایده‌های خلاقانه، معرفی کتاب و بررسی اسباب‌بازی‌ها در بلاگ اینطوریاس. همراهی برای آموزش و سرگرمی.",
		url: "https://intorias.com/blog",
		images: [
			{
				url: "https://intorias.com/logo.svg",
				width: 1200,
				height: 630,
				alt: "بلاگ اینطوریاس",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: "بلاگ اینطوریاس | مجله لوازم‌التحریر، اسباب‌بازی و کتاب",
		description:
			"ایده‌های خلاقانه، معرفی کتاب، بررسی اسباب‌بازی‌ها و لوازم‌التحریر در بلاگ اینطوریاس.",
		images: ["https://intorias.com/logo.svg"],
	},
	alternates: {
		canonical: "https://intorias.com/blog",
	},
};

const MagLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div>
      <Navbar />
      <Script id="blog-jsonld" type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "بلاگ اینطوریاس",
          url: "https://intorias.com/blog",
          description:
            "بلاگ اینطوریاس؛ مرجع خلاقیت، معرفی کتاب، اسباب‌بازی و لوازم‌التحریر.",
          publisher: {
            "@type": "Organization",
            name: "اینطوریاس",
            url: "https://intorias.com",
            logo: {
              "@type": "ImageObject",
              url: "https://intorias.com/logo.svg",
            },
          },
          inLanguage: "fa",
        })}
      </Script>
      {children}
    </div>
  );
};

export default MagLayout;
