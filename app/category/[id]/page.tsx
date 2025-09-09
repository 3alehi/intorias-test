import React from 'react'
import ClientCategory from './ClientCategory'
import { Metadata } from 'next'

const SITE_URL = 'https://intorias.com'
const LOGO_URL = `${SITE_URL}/logo.svg`

type CategorySEO = {
  title: string
  description: string
  keywords: string
  path: string
  ogType: 'website'
  schemaType: 'BookStore' | 'ToyStore' | 'Store'
  schemaName: string
}

function getCategorySEO(id: string): CategorySEO {
  if (id === '7') {
    return {
      title: 'خرید کتاب | رمان، آموزشی، کودک و عمومی | اینطوریاس',
      description:
        'در بخش کتاب فروشگاه اینطوریاس انواع رمان، کتاب‌های آموزشی، کتاب کودک و عمومی را با قیمت مناسب و ارسال سریع بخرید. انتخابی متنوع برای همه سلیقه‌ها.',
      keywords:
        'خرید کتاب, کتاب رمان, کتاب کودک, کتاب آموزشی, فروشگاه کتاب آنلاین, اینطوریاس',
      path: '/category/7',
      ogType: 'website',
      schemaType: 'BookStore',
      schemaName: 'کتاب‌های اینطوریاس',
    }
  }
  if (id === '20') {
    return {
      title:
        'خرید لوازم‌التحریر | دفتر، خودکار، مداد و نوشت‌افزار باکیفیت | اینطوریاس',
      description:
        'انواع لوازم‌التحریر شامل دفتر، خودکار، مداد، پاک‌کن، جامدادی و وسایل نوشت‌افزار با کیفیت عالی و قیمت مناسب در فروشگاه اینطوریاس. خرید آنلاین لوازم تحریر با ارسال سریع.',
      keywords:
        'لوازم التحریر, خرید لوازم التحریر, نوشت افزار, دفتر, خودکار, مداد, جامدادی, فروشگاه لوازم التحریر, اینطوریاس',
      path: '/category/20',
      ogType: 'website',
      schemaType: 'Store',
      schemaName: 'لوازم‌التحریر اینطوریاس',
    }
  }
  if (id === '18') {
    return {
      title:
        'خرید خنزل‌پنزل | اکسسوری، دکوری و خرده‌ریزهای بامزه | اینطوریاس',
      description:
        'در بخش خنزل‌پنزل فروشگاه اینطوریاس انواع اکسسوری‌های بامزه، دکوری‌های کوچک و خرده‌ریزهای جذاب رو پیدا کن. قیمت مناسب، تنوع زیاد و ارسال سریع.',
      keywords:
        'خنزل پنزل, خرید خنزل پنزل, اکسسوری بامزه, دکوری کوچک, خرده ریز, فروشگاه خنزل پنزل, اینطوریاس',
      path: '/category/18',
      ogType: 'website',
      schemaType: 'Store',
      schemaName: 'خنزل‌پنزل‌های اینطوریاس',
    }
  }
  return {
    title: 'خرید اسباب‌بازی | فکری، آموزشی، کودک و سرگرمی | اینطوریاس',
    description:
      'در بخش اسباب‌بازی فروشگاه اینطوریاس انواع اسباب‌بازی فکری، آموزشی، کودک و سرگرمی را با قیمت مناسب و ارسال سریع بخرید. تنوع بالا برای همه سنین.',
    keywords:
      'خرید اسباب‌بازی, اسباب‌بازی فکری, اسباب‌بازی آموزشی, اسباب‌بازی کودک, فروشگاه اسباب‌بازی, اینطوریاس',
    path: '/category/19',
    ogType: 'website',
    schemaType: 'ToyStore',
    schemaName: 'اسباب‌بازی‌های اینطوریاس',
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const cfg = getCategorySEO(id)
  const canonical = `${SITE_URL}${cfg.path}`

  return {
    title: cfg.title,
    description: cfg.description,
    keywords: cfg.keywords,
    alternates: { canonical },
    openGraph: {
      type: cfg.ogType,
      siteName: 'اینطوریاس',
      title: cfg.title,
      description: cfg.description,
      url: canonical,
      locale: 'fa_IR',
      images: [{ url: LOGO_URL }],
    },
    twitter: {
      card: 'summary_large_image',
      title: cfg.title,
      description: cfg.description,
      images: [LOGO_URL],
    },
    icons: {
      icon: LOGO_URL,
    },
  }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cfg = getCategorySEO(id)
  const canonical = `${SITE_URL}${cfg.path}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': cfg.schemaType,
    name: cfg.schemaName,
    url: canonical,
    description: cfg.description,
    publisher: {
      '@type': 'Organization',
      name: 'اینطوریاس',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: LOGO_URL,
      },
    },
    inLanguage: 'fa',
  }

  return (
    <>
      <ClientCategory />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  )
}
