"use client";
import React, { useState, useMemo } from "react";
import Close from "../icons/Close";
import { Button } from "../ui/button";
import AddToList from "../icons/AddToList";
import Image from "next/image";
import SlecetedAddress from "../icons/SlecetedAddress";
import SelectListSkeleton from "../Skeleton/SelectListSkeleton";
import { addProductToList } from "@/utils/api/addToList";
import toast from "react-hot-toast";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { likeProduct } from "@/utils/api/addProductLike";

interface MediaFile {
  collection_name: string;
  main_link: string;
  conversion_links: {
    [key: string]: string;
  };
}

interface ListItemProduct {
  media_files: MediaFile[];
  id?: string | number;
}

interface ListItem {
  id: string;
  title: string;
  products_count: number | null;
  items?: ListItemProduct[];
  contains_item?: boolean;
}

interface Wishlist {
  products_count: number;
  product_ids?: Array<string | number>;
  last_product?: {
    id?: string | number;
    media_files: MediaFile[];
  };
}

interface SelectListProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setCreateList: React.Dispatch<React.SetStateAction<boolean>>;
  id: string;
  data?: {
    wishlist?: Wishlist;
    collections: ListItem[];
  };
  isLoading: boolean;
  refetch: (options?: RefetchOptions) => Promise<QueryObserverResult<{ wishlist?: Wishlist; collections: ListItem[] }, Error>>;
  onLiked?: () => void;
}

const getImageUrl = (item: ListItem | Wishlist): string => {
  if ("last_product" in item && item.last_product) {
    const frontImage = item.last_product.media_files.find(
      (file) => file.collection_name === "book_front_image"
    );
    if (frontImage?.conversion_links?.thumbnail_192_192) {
      return frontImage.conversion_links.thumbnail_192_192;
    }
    const mainImage = item.last_product.media_files.find(
      (file) => file.collection_name === "normal_product_main_image"
    );
    if (mainImage?.conversion_links?.thumbnail_192_192) {
      return mainImage.conversion_links.thumbnail_192_192;
    }
  } else if ("items" in item && item.items?.[0]) {
    const firstProduct = item.items[0];
    const frontImage = firstProduct.media_files.find(
      (file) => file.collection_name === "book_front_image"
    );
    if (frontImage?.conversion_links?.thumbnail_192_192) {
      return frontImage.conversion_links.thumbnail_192_192;
    }
    const mainImage = firstProduct.media_files.find(
      (file) => file.collection_name === "normal_product_main_image"
    );
    if (mainImage?.conversion_links?.thumbnail_192_192) {
      return mainImage.conversion_links.thumbnail_192_192;
    }
  }
  return "/box-open.png";
};

const SelectList: React.FC<SelectListProps> = ({
  isOpen,
  setIsOpen,
  id,
  setCreateList,
  data,
  isLoading,
  refetch,
  onLiked,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const wishlistItem: ListItem = useMemo(() => {
    const wishlist = data?.wishlist;
    return wishlist
      ? {
          id: "wishlist",
          title: "علاقه مندی",
          products_count: wishlist.products_count ?? 0,
          items: wishlist.last_product
            ? [{ media_files: wishlist.last_product.media_files, id: wishlist.last_product.id }]
            : [],
          contains_item: Array.isArray(wishlist.product_ids)
            ? wishlist.product_ids.some((pid) => String(pid) === String(id))
            : false,
        }
      : {
          id: "wishlist",
          title: "علاقه مندی",
          products_count: 0,
          items: [],
          contains_item: false,
        };
  }, [data?.wishlist, id]);

  const computedCollections: ListItem[] = useMemo(() => {
    const collections = data?.collections ?? [];
    const currentId = String(id);
    return collections.map((col) => {
      if (typeof col.contains_item === "boolean") return col;
      const hasItem = Array.isArray(col.items)
        ? col.items.some((p) => (p?.id != null ? String(p.id) : "") === currentId)
        : false;
      return { ...col, contains_item: hasItem };
    });
  }, [data?.collections, id]);

  const addToListFunc = async (listId: string) => {
    setIsSubmitting(true);
    try {
      await addProductToList({
        listId,
        productId: String(id),
      });
      if (onLiked) onLiked();
      refetch();
      setSelectedId(null);
      setIsOpen(false);
    } catch {
      toast.error("مشکلی در افزودن به لیست به وجود آمد");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedId(null);
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 max-md:px-4">
      <div className="bg-white rounded-lg shadow-lg p-3 w-full max-w-md relative h-[550px] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center w-full">
          <p className="text-xl font-light text-customGray">افزودن به لیست</p>
          <button
            className="border border-[#E8EAEE] w-[45px] h-[45px] rounded-2xl cursor-pointer flex justify-center items-center"
            onClick={handleClose}
          >
            <Close />
          </button>
        </div>

        {/* Create new list button */}
              <Button
          className="bg-transparent border border-customRed text-customRed text-lg font-normal mt-8"
          onClick={() => {
            setCreateList(true);
            setSelectedId(null);
            setIsOpen(false);
          }}
        >
          <AddToList /> ایجاد و افزودن به لیست جدید
        </Button>

        {/* Scrollable List Area */}
        <div className="mt-3 overflow-y-auto pr-1 flex-1">
          <p className="text-sm font-light text-customGray">لیست‌های موجود</p>
          <div className="mt-3 space-y-2" dir="ltr">
            {isLoading ? (
              <SelectListSkeleton />
            ) : (
              <>
                {/* Wishlist */}
                <div
                  key="wishlist"
                  className={`p-2 border ${
                    selectedId === "wishlist" || wishlistItem.contains_item
                      ? "border-aquaBlue"
                      : "border-lightGrayBlue"
                  } rounded-lg flex items-stretch gap-2 ${
                    wishlistItem.contains_item
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                  }`}
                  dir="rtl"
                  onClick={() => {
                    if (!wishlistItem.contains_item) {
                      setSelectedId((prevId) => (prevId === "wishlist" ? null : "wishlist"));
                    }
                  }}
                >
                  <div className="w-[80px] h-[80px] rounded-lg overflow-hidden shrink-0">
                    <Image
                      src={getImageUrl(wishlistItem)}
                      alt="wishlist"
                      width={80}
                      height={80}
                      loading="lazy"
                      className={`object-cover w-full h-full ${
                        getImageUrl(wishlistItem) === "/box-open.png" ? "object-none" : ""
                      }`}
                    />
                  </div>
                  <div className="w-full flex flex-col justify-around">
                    <p className="font-medium text-customGray">{wishlistItem.title}</p>
                    <div className="flex items-center gap-4 text-customGray font-light">
                      <p>{wishlistItem.products_count ?? 0} محصول</p>
                    </div>
                  </div>
                  <div className="flex justify-center items-center">
                    {(selectedId === "wishlist" || wishlistItem.contains_item) && <SlecetedAddress />}
                  </div>
                </div>

                {/* Render collections */}
                {computedCollections.map((item) => {
                  const isDisabled = item.contains_item === true;
                  return (
                    <div
                      key={item.id}
                      className={`p-2 border ${
                        selectedId === item.id || isDisabled ? "border-aquaBlue" : "border-lightGrayBlue"
                      } rounded-lg flex items-stretch gap-2 ${
                        isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                      }`}
                      dir="rtl"
                      onClick={() => {
                        if (!isDisabled) {
                          setSelectedId((prevId) => (prevId === item.id ? null : item.id));
                        }
                      }}
                    >
                      <div className="w-[80px] h-[80px] rounded-lg overflow-hidden shrink-0">
                        <Image
                          src={getImageUrl(item)}
                          alt="product"
                          width={80}
                          height={80}
                          loading="lazy"
                          className={`object-cover w-full h-full ${
                            getImageUrl(item) === "/box-open.png" ? "object-none" : ""
                          }`}
                        />
                      </div>
                      <div className="w-full flex flex-col justify-around">
                        <p className="font-medium text-customGray">{item.title}</p>
                        <div className="flex items-center gap-4 text-customGray font-light">
                          <p>{item.products_count ?? 0} محصول</p>
                          <p>لیست عمومی</p>
                        </div>
                      </div>
                      <div className="flex justify-center items-center">
                        {(selectedId === item.id || item.contains_item) && <SlecetedAddress />}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* Fixed confirm button */}
        <div className="w-full pt-3 border-t flex justify-end mt-3">
          <Button
            onClick={() => {
              if (selectedId !== "wishlist") {
                if (selectedId) {
                  addToListFunc(selectedId);
                }
              } else {
                setIsSubmitting(true);
                likeProduct(id)
                  .then(() => {
                    if (onLiked) onLiked();
                    refetch();
                    setSelectedId(null);
                    setIsOpen(false);
                  })
                  
                  .finally(() => {
                    setIsSubmitting(false);
                  });
              }
            }}
            disabled={selectedId === null || isSubmitting}
            className="py-2 px-4 md:px-[82px] text-base md:text-lg w-full md:w-auto disabled:text-customGray disabled:cursor-not-allowed text-white disabled:font-light mt-3 bg-aquaBlue disabled:bg-light-gray border disabled:border-CloudGray"
          >
            {isSubmitting ? "......" : "تایید"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SelectList;
