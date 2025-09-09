import { getHome } from "@/utils/api/getHome";
import Slider from "@/components/Home/Slider";
import Special from "@/components/Home/Special";
import BookCategory from "@/components/Home/BookCategory";
import Suggest from "@/components/Home/Suggest";
import SuggestBooke from "@/components/Home/SuggestBooke";
import CollectionListBox from "@/components/CollectionListBox";
import AllPublisher from "@/components/Home/AllPublisher";
import Writer from "@/components/Home/Writer";
import Link from "next/link";
import ClientBlog from "@/components/Mag/ClientBlog";
import Image from "next/image";

// Define MediaFile type
interface MediaFile {
  main_link?: string;
}

interface CollectionData {
  id: number | string;
  title: string;
  items: {
    media_files: { main_link: string }[];
    main_price_formatted?: string;
    price_formatted?: string;
  }[];
}

type Post = {
  id: number;
  title: string;
  excerpt: string;
  thumbnail: string | null;
  categoryName: string | null;
  date: string;
};

type WPPost = {
  id: number;
  title: { rendered: string };
  excerpt: { rendered: string };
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
    "wp:term"?: [[{ name: string }]];
  };
};

// Validate if a URL is a valid image URL (not SVG markup)
const isValidImageUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  if (url.startsWith("<svg")) return false;
  return /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
};

// Tiny blurred placeholder (light gray) for lazy-loaded images
const BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0nMTAyNCcgaGVpZ2h0PSc1NzYnIHZpZXdCb3g9JzAgMCAxMDI0IDU3NicgeG1sbnM9J2h0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnJz48cmVjdCB3aWR0aD0nMTAyNCcgaGVpZ2h0PSc1NzYnIGZpbGw9JyNkZGQnLz48L3N2Zz4=";

async function getPostsWithExtras(url: string): Promise<Post[]> {
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } }); // Add revalidation for ISR
    if (!res.ok) {
      throw new Error(`Failed to fetch posts: ${res.status} ${res.statusText}`);
    }
    const posts: WPPost[] = await res.json();

    return posts.map((post: WPPost) => {
      const media = post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes;
      const thumbnail =
        media?.full?.source_url ||
        media?.woocommerce_single?.source_url ||
        media?.large?.source_url ||
        media?.medium_large?.source_url ||
        media?.thumbnail?.source_url ||
        null;
      
      const categoryName = post._embedded?.["wp:term"]?.[0]?.[0]?.name || null;

      return {
        id: post.id,
        title: post.title.rendered,
        excerpt: post.excerpt.rendered,
        thumbnail,
        categoryName,
        date: post.date,
      };
    });
  } catch (error) {
    console.error("Error in getPostsWithExtras:", error);
    return [];
  }
}

async function getLatestPosts(): Promise<Post[]> {
  try {
    return await getPostsWithExtras(
      "https://sooremehr.ir/wp-json/wp/v2/posts?per_page=9&orderby=date&order=desc&_embed"
    );
  } catch (error) {
    console.error("Error in getLatestPosts:", error);
    return [];
  }
}

async function getHomeData() {
  try {
    const data = await getHome();
    if (!data?.data) {
      throw new Error("Invalid data structure returned from getHome");
    }
    return data;
  } catch (error) {
    console.error("Error in getHomeData:", error);
    return { data: {} }; // Return empty data to prevent crashes
  }
}

const Page = async () => {
  const data = await getHomeData();
  const latestPosts: Post[] = await getLatestPosts();

  return (
    <div className="mb-[100px] max-md:mb-10">
      <div className="w-full">
        {data.data && <Slider data={data} />}
      </div>

      <div className="mt-12 max-lg:mt-9  ">
        {data.data && <Special data={data} />}
      </div>

      <div className="mt-10 container mx-auto max-md:mt-0 max-lg:mt-9  max-lg:px-6
 lg:px-6 max-sm:px-0">
        <div className="max-md:px-4">
          {data.data?.["categories[0]"] && (
            <BookCategory
              data={data.data["categories[0]"]}
              title={"دسته بندی کتاب ها"}
            />
          )}
        </div>

        {data.data?.["collections[0]"]?.[0] && (
          <div className="mt-12 max-md:px-4 max-md:mt-10 max-lg:mt-9">
            <Suggest data={data.data["collections[0]"][0]} dark={false} />
          </div>
        )}

        {data.data?.["collections[3]"]?.[0] && (
          <div className="mt-12 max-lg:mt-9">
            <SuggestBooke data={data.data["collections[3]"][0]} />
          </div>
        )}

        <div className="max-md:px-4">
          {data.data?.["categories[1]"] && (
            <BookCategory
              data={data.data["categories[1]"]}
              title={"دسته بندی لوازم التحریر ، خنزل - پنزل و اسباب بازی"}
            />
          )}

          {Array.isArray(data.data?.["collections[2]"]) && (
            <div className="grid grid-cols-3 max-lg:mt-9 mt-12 gap-4 border p-2 rounded-2xl overflow-hidden max-md:grid-cols-1">
              {data.data["collections[2]"]
                .slice(0, 4)
                .map((item: CollectionData) => (
                  <CollectionListBox key={item.id} data={item} />
                ))}
            </div>
          )}

       {Array.isArray(data.data?.["banners[2]"]) && (
  <div className="mt-16 max-md:mt-11 max-lg:mt-9 grid grid-cols-2 gap-5 max-md:gap-2 max-md:grid-cols-1 justify-center">
    {data.data["banners[2]"].map(
      (item: {
        id: number;
        media_files: MediaFile[];
        title: string;
        url: string;
      }) => {
        const imageSrc = isValidImageUrl(item.media_files[0]?.main_link)
          ? item.media_files[0]?.main_link || "/fallback.jpg"
          : "/fallback.jpg";
        return (
          <Link href={item.url} key={item.id} className="flex justify-center">
            <Image
              className="rounded-2xl object-contain 
                        "
              src={imageSrc}
              alt={item.title}
              width={640}
              height={360}
              loading="lazy"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 640px"
            />
          </Link>
        );
      }
    )}
  </div>
)}

        </div>
      </div>

      {data.data?.["collections[1]"]?.[0] && (
        <div className="mt-16 bg-[#101010] max-md:mt-11 max-lg:mt-9">
          <div className="container mx-auto max-md:px-4">
            <Suggest data={data.data["collections[1]"][0]} dark={true} />
          </div>
        </div>
      )}

      <div className="container mx-auto mt-27 max-md:mt-11 max-lg:mt-9  max-lg:px-6
 lg:px-6">
        {data.data?.authors && (
          <div className="mt-16 max-md:mt-11 max-lg:mt-9 ">
            <Writer data={data.data.authors} />
          </div>
        )}

        {data.data?.publishers && (
          <div className="mt-[100px] max-md:mt-11 max-lg:mt-9">
            <AllPublisher data={data.data.publishers} />
          </div>
        )}

        <div className="max-md:px-4 ">
          <ClientBlog latestPosts={latestPosts} homePage={true} />
          
        </div>
      </div>
    </div>
  );
};

export default Page;