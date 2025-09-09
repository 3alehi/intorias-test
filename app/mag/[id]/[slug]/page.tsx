// app/mag/[id]/[slug]/page.tsx
import React from "react";
import Link from "next/link";
import Gallery from "@/components/Mag/Gallery";
import Share from "@/components/Mag/Share";
import CopyUrl from "@/components/Mag/Copy";
import RelatedPostsSlider from "@/components/Mag/RelatedPostsSlider";
import { convertToJalali } from "@/utils/helper/convetDataToTime";
import Breadcrumb from "@/components/Breadcrumb";

type WPPost = {
  id: number;
  title: { rendered: string };
  excerpt?: { rendered: string };
  content: { rendered: string };
  date: string;
  _embedded?: {
    "wp:featuredmedia"?: [
      {
        media_details?: {
          sizes?: {
            [key: string]: {
              source_url: string;
            };
          };
        };
      }
    ];
    "wp:term"?: Array<
      Array<{
        id: number;
        name: string;
        taxonomy: string;
      }>
    >;
  };
};

interface PageProps {
  params: Promise<{ id: string; slug: string }>;
}

async function fetchPost(id: string): Promise<WPPost | null> {
  try {
    const res = await fetch(
      `https://sooremehr.ir/wp-json/wp/v2/posts/${id}?_embed`,
      { next: { revalidate: 604800 } }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchRelatedPosts(post: WPPost): Promise<WPPost[]> {
  if (!post._embedded) return [];

  const categoryIds =
    post._embedded["wp:term"]
      ?.flat()
      .filter((term) => term.taxonomy === "category")
      .map((term) => term.id) || [];

  if (categoryIds.length === 0) return [];

  try {
    const res = await fetch(
      `https://sooremehr.ir/wp-json/wp/v2/posts?categories=${categoryIds.join(
        ","
      )}&per_page=5&exclude=${post.id}&_embed`,
      { next: { revalidate: 604800 } }
    );
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

function extractImageUrls(html: string): string[] {
  const regex = /<img[^>]+src="([^">]+)"/g;
  const urls = [];
  let match;
  while ((match = regex.exec(html))) {
    let url = match[1];
    url = url.replace(/-\d+x\d+(?=\.\w{3,4}$)/, "");
    urls.push(url);
  }
  return urls;
}

function removeImgTags(html: string): string {
  return html.replace(/<img[^>]*>/g, "");
}

export default async function Page({ params }: PageProps) {
  function calculateReadingTime(html: string, wordsPerMinute = 200): number {
    const text = html.replace(/<[^>]+>/g, "");
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return minutes;
  }

  const { id } = await params;
  const defaultThumbnail = "https://via.placeholder.com/414x261?text=No+Image";

  const post = await fetchPost(id);
  if (!post) {
    return (
      <div className="p-4">
        <p>پستی یافت نشد.</p>
      </div>
    );
  }

  const relatedPosts = await fetchRelatedPosts(post);
  const media = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;

  const thumbnail =
    media?.full?.source_url ||
    media?.large?.source_url ||
    media?.medium_large?.source_url ||
    media?.thumbnail?.source_url ||
    defaultThumbnail;

  const terms = post._embedded?.["wp:term"]?.flat() || [];
  const tags = terms.filter((term) => term.taxonomy === "post_tag");

  const imageUrls = extractImageUrls(post.content.rendered);
  const contentWithoutImages = removeImgTags(post.content.rendered);
  const convertedPosts = relatedPosts.map((item) => {
    const thumbnail =
      item._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes
        ?.medium_large?.source_url ||
      item._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes?.thumbnail
        ?.source_url ||
      defaultThumbnail;

    const category = item._embedded?.["wp:term"]
      ?.flat()
      .find((term) => term.taxonomy === "category");

    return {
      id: item.id,
      title: item.title.rendered,
      excerpt: item.excerpt?.rendered || "",
      thumbnail,
      categoryName: category?.name || null,
      categoryId: category?.id || null,
      date: item.date,
    };
  });

  return (
    <div className="mb-[189px] max-md:mb-[119px] max-md:px-4 max-lg:px-6 lg:px-6 container">
      <div className="mt-6">
        <Breadcrumb
          showMobile={false}
          items={[
            { label: "اخبار و مقالات", href: "/mag/new-blog?page=1" },
            { label: post.title.rendered, href: "" },
          ]}
        />
      </div>

      <div className="mx-auto mt-4 max-md:mt-10 flex flex-col md:flex-row gap-6">
        <main className="md:flex-shrink-0 lg:w-full max-lg:w-full xl:w-[65%] w-full">
          <h1
            className="text-3xl max-md:text-base xl:text-4xl font-bold text-[#262626] mb-5 max-lg:text-lg lg:text-lg"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
          <img
            src={thumbnail}
            alt={post.title.rendered}
            className="w-full h-[300px] md:h-[477px] max-md:h-[183px] rounded-3xl object-cover"
          />
          <div className="mt-8 w-full flex justify-between text-customGray">
            <div className="flex items-center">
              <p className="text-sm font-normal">زمان مطالعه :</p>
              <p className="text-sm font-bold">
                حدود {calculateReadingTime(post.content.rendered)} دقیقه
              </p>
            </div>
            <p className="text-sm font-normal">{convertToJalali(post.date)}</p>
          </div>
          <div
            className="p-9 max-md:p-4 max-md:leading-8 max-md:text-base text-justify text-[#333333] bg-[#F8F9FB] rounded-2xl text-lg font-light mt-4"
            dangerouslySetInnerHTML={{ __html: post.excerpt?.rendered || "" }}
          />
          <div
            className="mt-6 text-[#333333] text-base md:text-lg font-light leading-7 md:leading-9 text-justify"
            dangerouslySetInnerHTML={{ __html: contentWithoutImages }}
          />

          {imageUrls.length > 0 && <Gallery images={imageUrls} />}

          {tags.length > 0 && (
            <>
              <p className="text-2xl font-bold xl:mt-19 max-lg:mt-6 lg:mt-6 text-[#262626]">
                برچسب ها:
              </p>
              <div className="flex mt-4 flex-wrap gap-2">
                {tags.map((tag) => (
                  <Link
                    href={`/mag/tag/${tag.id}/${tag.name}`}
                    key={tag.id}
                    className="text-customGray px-2 py-1 rounded font-normal"
                  >
                    {tag.name}
                  </Link>
                ))}
              </div>
            </>
          )}

          <div className="w-full flex items-center justify-between mt-5">
            <Share title={post.title.rendered} />
            <CopyUrl />
          </div>
        </main>

        {/* سایدبار */}
        <aside className="hidden xl:flex flex-col w-full md:flex-1 mt-8">
          <h2 className="text-2xl text-customGray font-bold mb-4">
            مطالب مرتبط
          </h2>
          {relatedPosts.length === 0 ? (
            <p>مطالب مرتبطی یافت نشد.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {relatedPosts.slice(0,4).map((rPost) => {
                const rMedia =
                  rPost._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;

                const rThumbnail =
                  rMedia?.medium_large?.source_url ||
                  rMedia?.thumbnail?.source_url ||
                  defaultThumbnail;

                return (
                  <Link
                    key={rPost.id}
                    href={`/mag/${rPost.id}/${encodeURIComponent(rPost.title.rendered)}`}
                    className="flex gap-3 p-3 border rounded-2xl hover:shadow-md transition-shadow w-full"
                  >
                    <img
                      src={rThumbnail}
                      alt={rPost.title.rendered}
                      className="w-1/4 max-w-[100px] aspect-square object-cover rounded-2xl flex-shrink-0"
                    />
                    <div className="flex flex-col justify-between flex-1 text-customGray">
                      <h3
                        className="text-sm font-medium line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: rPost.title.rendered }}
                      />
                      <p className="text-xs font-normal">{convertToJalali(rPost.date)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </aside>
      </div>
      <div className="w-full">
        <RelatedPostsSlider posts={convertedPosts} />
      </div>
    </div>
  );
}