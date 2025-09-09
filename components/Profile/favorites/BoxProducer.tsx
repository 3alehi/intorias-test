import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Trash2 } from "lucide-react";
import { Loader2 } from "lucide-react"; 

type BoxProducerProps = {
  id: string;
  title: string;
media?: string;
  gender?:string ; 
  href: string;
  booksCount?: number;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
};

export default function BoxProducer({
  id,
  title,
  media,
  booksCount,
  gender,
  onDelete,
  href,
  isDeleting = false,
}: BoxProducerProps) {
const getImg = () => {
  if (media && media.trim() !== "") {
    return media;
  }
  if (gender === "1") return "/man.png";
  if (gender === "2") return "/woman.png";
  return "/images/default.jpg"; 
};

  return (
    <div className="relative border px-5 rounded-lg hover:shadow-md transition">
      {onDelete && (
        <button
          onClick={() => onDelete(id)}
          className="absolute top-2 left-2 z-10 text-gray-500 hover:text-red-600 transition"
          aria-label="حذف"
          disabled={isDeleting}
        >
          {isDeleting ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <Trash2 size={18} />
          )}
        </button>
      )}

      <Link href={`/${href}/${id}`}>
        <div className="w-full flex flex-col items-center justify-center mt-7 max-md:mt-5">
          <Image
            className="w-[128px] max-md:w-[98px] max-md:h-[98px] border-8 object-cover border-light-gray h-[128px] rounded-full"
            src={getImg()}
            alt={title || "پروفایل"}
            width={128}
            height={128}
            loading="lazy"
            placeholder="blur"
            blurDataURL="/placeholder-blur.png"
          />
          <p className="mt-1 text-xl font-light text-charcoal line-clamp-1">
            {title}
          </p>
          <div className="w-full flex justify-between my-3 text-current text-sm font-extralight">
            <p>{booksCount === 0 ? "" : `${booksCount} اثر`}</p>
            <p>مشاهده</p>
          </div>
        </div>
      </Link>
    </div>
  );
}
