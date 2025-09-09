import type { Metadata } from 'next';
import ClientPage from '../ClientPage';

const SITE_URL = 'https://intorias.com';
const LOGO_URL = `${SITE_URL}/logo.svg`;

async function fetchProductServer(id: string) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  try {
    const res = await fetch(`${API_URL}/books/${id}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      // Ensure fresh metadata per product request
      cache: 'no-store',
      // Revalidate can be added if needed
    });
    if (!res.ok) throw new Error('Failed to fetch product');
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const productRes = await fetchProductServer(id);
  const product = productRes?.data;

  const title = product?.title ? `${product.title} | اینطوریاس` : 'محصول | اینطوریاس';
  const description = product?.description || 'خرید آنلاین با بهترین قیمت از فروشگاه اینطوریاس.';
  const canonical = `${SITE_URL}/product/${id}`;
  const image = product?.media_files?.[0]?.main_link || LOGO_URL;

  // Basic keywords from title + type
  const baseKeywords = product?.title
    ? `${product.title}, خرید ${product.title}, قیمت ${product.title}, اینطوریاس`
    : 'اینطوریاس, خرید آنلاین, فروشگاه اینترنتی';

  const isBook = typeof product?.type_title === 'string' && product.type_title.includes('کتاب');

  return {
    title,
    description,
    keywords: baseKeywords,
    alternates: { canonical },
    openGraph: {
      type: isBook ? 'book' : 'website',
      siteName: 'اینطوریاس',
      title,
      description,
      url: canonical,
      locale: 'fa_IR',
      images: [{ url: image }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    icons: { icon: LOGO_URL },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productRes = await fetchProductServer(id);
  const product = productRes?.data || {};

  interface Creator {
    name?: string;
    role_title?: string;
  }

  const isBook = typeof product?.type_title === 'string' && product.type_title.includes('کتاب');
  const productUrl = `${SITE_URL}/product/${id}`;
  const image = product?.media_files?.[0]?.main_link || LOGO_URL;

  // Attempt to derive book fields from attributes/creators
  const attributes = (product?.attributes as Record<string, Array<{ title: string; value: string }>>) || {};
  const flatAttrs = Object.values(attributes).flat();
  const findAttr = (name: string) => flatAttrs.find(a => a.title === name)?.value;
  const isbn = findAttr('شابک') || product?.isbn;
  const pageCount = Number(findAttr('تعداد صفحات')) || undefined;
  const bookFormat = findAttr('قطع');
  const publisherName = findAttr('ناشر');
  const authors: string[] = Array.isArray(product?.creators)
    ? (product.creators as Creator[])
        .filter((c: Creator) => String(c?.role_title || '').includes('نویسنده'))
        .map((c: Creator) => c?.name)
        .filter((n): n is string => typeof n === 'string' && n.length > 0)
    : [];

  const price = product?.price;
  const availability = product?.in_stock_count && product.in_stock_count > 0 ? 'InStock' : 'OutOfStock';
  const averageRating = productRes?.data?.rate?.rank || undefined;
  const reviewCount = Array.isArray(productRes?.data?.comments) ? productRes.data.comments.length : undefined;

  const jsonLd = isBook
    ? {
        '@context': 'https://schema.org/',
        '@type': 'Book',
        name: product?.title,
        image,
        description: product?.description,
        isbn,
        numberOfPages: pageCount,
        bookFormat,
        author: authors.map((name: string) => ({ '@type': 'Person', name })),
        publisher: publisherName
          ? { '@type': 'Organization', name: publisherName }
          : undefined,
        aggregateRating:
          averageRating && reviewCount
            ? {
                '@type': 'AggregateRating',
                ratingValue: String(averageRating),
                reviewCount: String(reviewCount),
              }
            : undefined,
        offers: {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: 'IRT',
          price: price != null ? String(price) : undefined,
          itemCondition: 'https://schema.org/NewCondition',
          availability: `https://schema.org/${availability}`,
          seller: { '@type': 'Organization', name: 'اینطوریاس' },
        },
      }
    : {
        '@context': 'https://schema.org/',
        '@type': 'Product',
        name: product?.title,
        image,
        description: product?.description,
        sku: product?.sku,
        mpn: product?.mpn,
        brand: product?.brand ? { '@type': 'Brand', name: product.brand } : undefined,
        aggregateRating:
          averageRating && reviewCount
            ? {
                '@type': 'AggregateRating',
                ratingValue: String(averageRating),
                reviewCount: String(reviewCount),
              }
            : undefined,
        offers: {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: 'IRT',
          price: price != null ? String(price) : undefined,
          itemCondition: 'https://schema.org/NewCondition',
          availability: `https://schema.org/${availability}`,
          seller: { '@type': 'Organization', name: 'اینطوریاس' },
        },
      };

  return (
    <div className='max-lg:px-6 lg:px-6 xl:px-0 max-md:px-0'>
      <ClientPage />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </div>
  );
}