import Link from "next/link";

interface Post {
  id: number;
  title: string;
  excerpt: string;
  thumbnail: string | null;
  categoryName: string | null;
  categoryId?: number | null;
  date: string;
}


export default function BoxMag({ post, show = true ,rounded=true , one }: { post: Post; show?: boolean ; rounded?:boolean , one?:boolean}) {
  
  return (
    <Link href={`/mag/${post.id}/${post.title}`}
      className={`relative h-full ${rounded ? 'rounded-3xl' : "rounded-3xl max-md:rounded-none"}  ${one ? "max-md:h-[147px]" : ""}  overflow-hidden bg-cover bg-center flex items-end cursor-pointer`}
      style={{ backgroundImage: `url(${post.thumbnail})` }}
    >
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 p-6 max-md:px-3 text-white w-full">
        {post.categoryName && (
          <Link href={`/mag/category/${post.categoryId}/${post.categoryName}`} className="font-light max-md:text-[10px] py-1  max-md:py-0 px-4 max-md:px-2 mb-3 rounded-full text-sm text-gray-900 bg-customOrange w-fit">
            {post.categoryName}
          </Link>
        )}

        <h2
          className="font-black text-2xl max-md:text-sm leading-snug line-clamp-2"
          dangerouslySetInnerHTML={{ __html: post.title }}
        />

        {show && (
          <div
            className="font-medium mt-2 max-md:text-xs line-clamp-3"
            dangerouslySetInnerHTML={{ __html: post.excerpt }}
          />
        )}
      </div>
    </Link>
  );
}
