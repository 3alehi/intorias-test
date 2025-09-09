"use client";
import Link from "next/link";
import { convertToJalali } from "@/utils/helper/convetDataToTime";

interface PostWithImages {
  id: number;
  thumbnailsInContent: string[];
  categoryName: string | null;
  categoryId: number | null;  // اضافه شد
  date: string;
  title: string;
}


interface ExploreProps {
  postsWithImages: PostWithImages[];
}

export default function Explore({ postsWithImages }: ExploreProps) {
  
  const postsWithFirstImage = postsWithImages
    .filter(post => post.thumbnailsInContent.length > 0)
    .map(post => ({
      id: post.id,
      src: post.thumbnailsInContent[0],
      title: post.title,
      categoryName: post.categoryName,
      date: post.date,
      CategoryId : post.categoryId
    }));

  if (postsWithFirstImage.length === 0) return null;

  const mainPost = postsWithFirstImage[0];
  const sidePosts = postsWithFirstImage.slice(1,4);

  return (
    <div className="flex flex-col md:flex-row items-start gap-8 max-md:px-4">
      {/* تصویر بزرگ */}
      <div className="w-full md:w-2/3">
        <Link           href={`/mag/${mainPost.id}/${encodeURIComponent(mainPost.title)}`}
 className="w-full justify-between z-20 flex items-center gap-2 text-white text-sm px-3 py-1 rounded-full">
          <p className="font-black text-4xl max-md:text-sm">تماشا کنید</p>
          <button
            className="flex items-center text-customOrange text-2xl font-extralight cursor-pointer max-md:text-sm"
          >
            مشاهده همه
            <svg
              className="mr-2"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1.25 0.5H11.75C12.125 0.5 12.5 0.875 12.5 1.25C12.5 1.67188 12.125 2 11.75 2H3.03125L15.2656 14.2344C15.5469 14.5156 15.5469 15.0312 15.2656 15.3125C14.9844 15.5938 14.4688 15.5938 14.1875 15.3125L2 3.07812V11.75C2 12.1719 1.625 12.5 1.25 12.5C0.828125 12.5 0.5 12.1719 0.5 11.75V1.25C0.5 0.875 0.828125 0.5 1.25 0.5Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </Link>

        <Link
          href={`/mag/${mainPost.id}/${encodeURIComponent(mainPost.title)}`}
          className="h-[420px] max-md:h-[185px] rounded-3xl relative flex mt-4 items-end p-6 text-white"
          style={{
            backgroundImage: `url(${mainPost.src})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-black/50 rounded-3xl"></div>

          <div className="relative z-10 max-w-xl">
            <div className="text-sm font-light mb-1 text-customGray">
              {mainPost.categoryName}
            </div>
            <h2 className="text-2xl font-bold mb-1 line-clamp-2 max-md:text-sm">
              {mainPost.title}
            </h2>
            <div className="text-sm font-medium">{convertToJalali(mainPost.date)}</div>
          </div>
        </Link>
      </div>

      {/* ۳ پست کنار */}
      <div className="w-full md:w-1/3 flex flex-col gap-14">
        {sidePosts.map(({ id, src, title, categoryName, date , CategoryId }) => (
          <Link
            key={id}
            href={`/mag/${id}/${encodeURIComponent(title)}`}
            className="flex gap-3 items-start"
          >
            <img
              src={src}
              alt={title}
              className="w-[213px] h-[120px]  max-md:h-[90px] object-cover rounded shadow"
            />
            <div className="text-white text-xs">
              <Link href={`/mag/category/${CategoryId}/${categoryName}`} className="py-1 px-3 rounded-2xl bg-customOrange w-fit font-light text-customGray">
                {categoryName}
              </Link>
              <div className="font-black text-base mt-4 line-clamp-2 max-md:text-xs">{title}</div>
              <div className="font-medium">{convertToJalali(date)}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
