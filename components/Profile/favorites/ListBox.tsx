import ArrowLeft from "@/components/icons/ArrowLeft";
import SelectSave from "@/components/icons/SelectSave";
import { unlikeCollection } from "@/utils/api/deleteLike";
import Image from "next/image";
import Link from "next/link";
import React from "react";

interface MediaFile {
  collection_name: string;
  conversion_links?: {
    thumbnail_192_192?: string;
  };
}

interface Product {
  id: string;
  title: string;
  media_files: MediaFile[];
}

interface Collection {
  id: string;
  title: string;
  products: Product[];
}

interface ListBoxProps {
  data: Collection;
  refetch: () => void;
}

const ListBox: React.FC<ListBoxProps> = ({ data, refetch }) => {
  const getProductImage = (product: Product): string => {
    const frontImage = product.media_files.find(
      (media) => media.collection_name === "book_front_image"
    );
    if (frontImage && frontImage.conversion_links?.thumbnail_192_192) {
      return frontImage.conversion_links.thumbnail_192_192;
    }

    const mainImage = product.media_files.find(
      (media) => media.collection_name === "normal_product_main_image"
    );
    if (mainImage && mainImage.conversion_links?.thumbnail_192_192) {
      return mainImage.conversion_links.thumbnail_192_192;
    }

    return "/default-image.jpg";
  };

  const displayedProducts =
    typeof window !== "undefined" && window.innerWidth < 768
      ? data.products.slice(0, 3)
      : data.products.slice(0, 6);

  return (
    <div className="border border-lightGrayBlue bg-lightBlueGray rounded-2xl overflow-hidden">
      <div className="py-3 px-4 w-full flex justify-between items-center">
        <div className="flex flex-col">
          <Link
            href={`/collections/show/${data.id}`}
            className="text-customGray cursor-pointer text-sm font-medium flex items-center"
          >
            {data.title}{" "}
            <span className="text-aquaBlue mr-1">
              <ArrowLeft className="w-[13px] h-[14px]" />
            </span>
          </Link>
        </div>
        <p
          onClick={() => {
            unlikeCollection(data.id).then((res: { success: boolean }) => {
              if (res.success) {
                refetch();
              }
            });
          }}
        >
          <SelectSave className="w-[18px] h-[20px] cursor-pointer" />
        </p>
      </div>

      <div className="flex gap-1">
        {displayedProducts.map((product: Product) => (
          <div key={product.id} className="">
            <Image
            width={148}
            height={148}
              src={getProductImage(product)}
              alt={product.title}
              className="w-[148px] h-[148px] object-cover overflow-hidden"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ListBox;