"use client";
import Gallery from "@/components/Product/Gallery";
import Summary from "@/components/Product/Summary";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Navigation, Autoplay } from "swiper/modules";
import {
  getquantityById,
  getTotalquantity,
  increasequantityById,
  MinesquantityById,
  saveObject,
} from "@/utils/helper/setProductBuy";
import React, { useEffect, useRef, useState, useCallback } from "react";
import ArrowRight from "@/components/icons/ArrowRight";
import ArrowLeftt from "@/components/icons/ArrowLeftt";
import Creators from "@/components/Product/Creators";
import { getProduct } from "@/utils/api/getProduct";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCollections } from "@/utils/api/getCollectionsList";
import Link from "next/link";
import CollectionListBox from "@/components/CollectionListBox";
import { useParams, useRouter } from "next/navigation";
import AddToCart from "@/components/Product/AddToCart";
import { addToCart } from "@/utils/api/addToCart";
import { useTotalItems } from "@/context/ContextCartShop";
import { removeToCart } from "@/utils/api/removeToCart";
import Share from "@/components/icons/Share";
import Save from "@/components/icons/Save";
// import { likeProduct } from "@/utils/api/addProductLike";
// import { DeleteProduct } from "@/utils/api/deleteLikeProduct";
import Card from "@/components/icons/Card";
import Delete from "@/components/icons/Delete";
import AddProduct from "@/utils/helper/LastSeen";
import ProductSkeleton from "@/components/Skeleton/ProductSkeleton";
import LastSean from "@/components/LastSean";
import BoxProduct from "@/components/BoxProduct";
import { getTokenFromCookie } from "@/utils/helper/getCooki";
import Alert from "@/components/icons/Alert";
import calculatePriceDrop from "@/utils/helper/Offer";
import Breadcrumb from "@/components/Breadcrumb";
import Tooltip from "@/components/Tooltip";
import toast from "react-hot-toast";
// import SelectSave from "@/components/icons/SelectSave";
import SelectList from "@/components/List/SelectList";
import ShowList from "@/components/List/ShowList";
import getAllList from "@/utils/api/getAllList";
import getKey from "@/utils/helper/getKey";
import { useSettings } from "../../context/SettingsContext";
import { ArrowLeft, Star } from "lucide-react";
import Comment from "@/components/Product/Comment";
import { getProductComments } from "@/utils/api/getCommet";
import Surprise from "@/components/icons/Surprise";
import { SendCommentPopUp } from "@/components/Product/SendCommentPopUp";
import type { Swiper as SwiperType } from "swiper/types"; // این رو اضافه کن
import { BookItem } from "../publisher/[id]/page";
import { MediaFile } from "@/components/Profile/MyList/ListBox";

interface Collection {
  id: string;
  title: string;
  media_files: MediaFile[];
}

// Import CollectionData type from CollectionListBox
interface CollectionData {
  id: number | string;
  title: string;
  items: {
    media_files: { main_link: string }[];
    main_price_formatted?: string;
    price_formatted?: string;
  }[];
}

interface ProductDetail {
  title: string;
  value: string;
}

interface CommentData {
  id?: string | number;
  avatar: string;
  name: string;
  body: string;
  date: string;
  likes?: number;
}

type ProductAttributes = {
  [key: string]: ProductDetail[];
};

export default function ClientPage() {
  const [createList, setCreateList] = useState<boolean>(false);
  const { settings } = useSettings();
  // const [loading, setLoading] = useState(false);
  const [showList, setShowList] = useState<boolean>(false);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [quantityInStock, setQuantityInStock] = useState<number>(0);
  const [showPopUpComment, setShowPopUpComment] = useState<boolean>(false);
  const { data: dataCart, setTotalItems } = useTotalItems();
  const { id } = useParams();
  const [showDetailes, setshowDetailes] = useState<boolean>(false);
  const [loadingProduct, setLoadingProduct] = useState<boolean>(false);
  const [quantity, setquantity] = useState<number>(0);
  const [loadingRemove, setLoadingRemove] = useState(false);
  // const [loadingLike , setLoadingLike] = useState<boolean>(false)
  // useEffect(()=>{
  // getProductComments(id)
  // .then(res =>{
  //   console.log(res.data.comments);
  // })
  // },[])
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasLongDescription, setHasLongDescription] = useState(false);
  const [hasF, setHasF] = useState<boolean>(false);
  const saveBtnRef = useRef<HTMLSpanElement | null>(null);
  const [likeTooltip, setLikeTooltip] = useState<{
    visible: boolean;
    message: string;
    anchor: HTMLElement | null;
  }>({ visible: false, message: "", anchor: null });
  const [showShareTooltip, setShowShareTooltip] = useState<boolean>(false);
  const [localQuantity, setLocalQuantity] = useState(0);
  const [isProcessingQuantity, setIsProcessingQuantity] = useState(false);

  const specsRef = useRef<HTMLDivElement | null>(null);
  const descriptionRef = useRef<HTMLDivElement | null>(null);
  const shareBtnRef = useRef<HTMLSpanElement | null>(null);
  const swiperRef = useRef<SwiperType | null>(null);

  const Token = getTokenFromCookie();

  const queryClient = useQueryClient();

  const toggleDescription = () => {
    setIsExpanded((prev) => !prev);
  };

  const { data, isLoading } = useQuery({
    queryKey: ["getProduct", id],
    queryFn: () => getProduct(id as string),
    refetchOnWindowFocus: false,
    refetchInterval: false,
    gcTime: 0,
    staleTime: 0,
  });

  const {
    data: dataComment,
    isLoading: isLoadingComment,
    refetch: refetchComment,
  } = useQuery({
    queryKey: ["getComment", id],
    queryFn: () => getProductComments(Number(id)),
  });

  const {
    data: getAllListData,
    isLoading: getAllListLoading,
    refetch,
  } = useQuery({
    queryKey: ["getAllList"],
    queryFn: () => getAllList(id as string),
    enabled: showList,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  });

  const { data: collection } = useQuery({
    queryKey: ["collection", 1],
    queryFn: () => fetchCollections(1),
  });

  useEffect(() => {
    // add product to last seen
    if (data?.data) {
      AddProduct(data.data);
    }

    // set meta title and description
    if (typeof document === "undefined") return;
    if (data?.data) {
      const metaTitle = `${data?.data?.title} | اینطوریاس`;
      const metaDescription = data?.data?.description || "توضیحات پیش‌فرض";
      document.title = metaTitle;
      const metaTag = document.querySelector('meta[name="description"]');
      if (metaTag) {
        metaTag.setAttribute("content", metaDescription);
      } else {
        const newMeta = document.createElement("meta");
        newMeta.name = "description";
        newMeta.content = metaDescription;
        document.head.appendChild(newMeta);
      }
    }

    // set hasF and quantityProduct
    if (!isLoading && data?.data) {
      setHasF(data?.data?.is_liked);
      setQuantityInStock(data?.data?.in_stock_count || 0);
    }
  }, [data]);

  useEffect(() => {
    if (!Token) {
      try {
        const quantity = getquantityById(id);
        setLocalQuantity(quantity || 0);
      } catch (error) {
        console.error("Error getting local quantity:", error);
        setLocalQuantity(0);
      }
    }
  }, [id, Token]);

  const addLocalBuy = useCallback(() => {
    try {
      increasequantityById(id);
      setLocalQuantity((prev) => prev + 1);
    } catch (error) {
      console.error("Error increasing local quantity:", error);
      toast.error("خطا در افزایش تعداد محصول");
    }
  }, [id]);

  const minesLocalBuy = useCallback(() => {
    try {
      MinesquantityById(id);
      setLocalQuantity((prev) => prev - 1);
      setTotalItems(getTotalquantity());
    } catch (error) {
      console.error("Error decreasing local quantity:", error);
      toast.error("خطا در کاهش تعداد محصول");
    }
  }, [id, setTotalItems]);

  const router = useRouter();

  useEffect(() => {
    const el = descriptionRef.current;
    if (!el) {
      setHasLongDescription(false);
      return;
    }

    const checkOverflow = () => {
      const collapsedClass = "line-clamp-6";
      const hasCollapsed = el.classList.contains(collapsedClass);
      if (!hasCollapsed) el.classList.add(collapsedClass);
      // Wait for layout
      requestAnimationFrame(() => {
        const hasOverflow = el.scrollHeight - el.clientHeight > 1;
        setHasLongDescription(hasOverflow);
        if (!hasCollapsed) el.classList.remove(collapsedClass);
      });
    };

    checkOverflow();

    const onResize = () => checkOverflow();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [data, isExpanded]);

  // function UnLikeProduct() {
  //   setLoading(true);
  //   DeleteProduct(id as string)
  //     .then(() => {
  //       setHasF(false);
  //     })
  //     .finally(() => {
  //       setLoading(false);
  //     });
  // }

  // function LikeProduct() {
  //   setLoading(true);
  //   likeProduct(id as string)
  //     .then((res) => {
  //       if (res.success) {
  //         setHasF(true);

  //       }
  //     })
  //     .finally(() => {
  //       setLoading(false);
  //     });
  // }
  useEffect(() => {
    const foundItem = dataCart?.items?.find((item) => item.id == Number(id));
    const qu = foundItem?.quantity || 0;
    setquantity(qu);
  }, [id, dataCart]);

  const handleAddToCart = async () => {
    if (isProcessingQuantity) return;
    setLoadingProduct(true);

    if (!getTokenFromCookie()) {
      // Handle local storage for guest users
      try {
        if (!localQuantity) {
          setLocalQuantity(1);
          saveObject(data?.data);
        } else {
          addLocalBuy();
        }
        setTotalItems(getTotalquantity());
      } catch (error) {
        console.error("Error adding to local cart:", error);
        toast.error("خطا در افزودن محصول به سبد خرید");
      } finally {
        setLoadingProduct(false);
      }
    } else {
      // Handle API for logged-in users
      setIsProcessingQuantity(true);
      try {
        const res = await addToCart(data?.data?.id, 1);
        if (res.success) {
          queryClient.invalidateQueries({ queryKey: ["cart"] });
          setTotalItems(res.data.total_items);
          const foundItem = res?.data?.items?.find(
            (item: { id: number; quantity: number }) => {
              if (item.id === Number(id)) {
                setquantity(item.quantity);
                return true;
              }
              return false;
            }
          );
          if (!foundItem) {
            setquantity(0);
          }
        }
      } catch (error) {
        console.error("Error adding to cart:", error);
        toast.error("خطا در افزودن محصول به سبد خرید");
      } finally {
        setIsProcessingQuantity(false);
        setLoadingProduct(false);
      }
    }
  };

  const handleRomeveProduct = async () => {
    if (isProcessingQuantity) return;

    if (Token) {
      setIsProcessingQuantity(true);
      setLoadingRemove(true);
      try {
        const res = await removeToCart(Number(id), 1);
        if (res.success) {
          queryClient.invalidateQueries({ queryKey: ["cart"] });
          setTotalItems(res.data.total_items);
          const foundItem = res?.data?.items?.find(
            (item: { id: number; quantity: number }) => item.id === Number(id)
          );
          setquantity(foundItem?.quantity || 0);
        } else {
          toast.error("خطا در حذف محصول");
        }
      } catch (error) {
        console.error("Error removing from cart:", error);
        toast.error("خطا در حذف محصول");
      } finally {
        setIsProcessingQuantity(false);
        setLoadingRemove(false);
      }
    } else {
      try {
        minesLocalBuy();
        setquantity(0);
      } catch (error) {
        console.error("Error removing from local cart:", error);
        toast.error("خطا در حذف محصول");
      } finally {
        setLoadingRemove(false);
      }
    }
  };

  // useEffect(() => {

  //   dataCart?.data?.items.some((item: { id: number; quantity: number }) => {
  //     if (item.id === Number(id)) {
  //       setquantity(item.quantity);
  //       return true;
  //     }
  //     return false;
  //   });
  // }, [id]);isLoading || isLoadingCart || isLoadingCol

  if (isLoading || isLoadingComment) {
    return <ProductSkeleton />;
  }

  const productAttributes: ProductAttributes = data?.data?.attributes || {};
  const attributeCount = Object.keys(productAttributes).length;
  const gridClass =
    attributeCount >= 4
      ? "grid-cols-4"
      : attributeCount === 3
      ? "grid-cols-3"
      : attributeCount === 2
      ? "grid-cols-2"
      : "grid-cols-1";

  if (!settings?.data || !Array.isArray(settings.data)) {
    return null;
  }

  const title = getKey(settings.data, "title");

  return (
    <div className="max">
      <div className="max-md:px-4">
        <Breadcrumb items={[{ label: data?.data?.title || "", href: "" }]} />
        <h1 className="mt-11 max-md:mt-4 text-4xl max-md:text-base font-bold text-customGray max-md:hidden">
          {data?.data?.title}
        </h1>

        <div className="flex flex-col sm:flex-row justify-between gap-12 max-md:gap-0 mt-5  max-lg:gap-4">
          <div className="order-1 sm:order-2 w-full text-center ">
            <div className="xl:grid xl:grid-cols-[auto_20px] max-md:flex max-md:flex-col-reverse max-md:space-y-4 max-lg:flex max-lg:flex-col-reverse max-lg:space-y-4 lg:flex lg:flex-col-reverse lg:space-y-4">
              <Gallery
                data={data?.data?.media_files}
                title={data?.data?.title}
              />

              <div
                className="flex xl:flex-col text-customGray mt-4
  max-md:order-1 max-md:flex-row-reverse max-md:items-center max-md:justify-start
  max-lg:order-1 max-lg:flex-row-reverse max-lg:items-center max-lg:justify-start max-lg:gap-6
    lg:order-1 lg:flex-row-reverse lg:items-center lg:justify-start lg:gap-6
  "
              >
                <span
                  className="cursor-pointer"
                  ref={shareBtnRef}
                  onClick={() => {
                    setShowShareTooltip(true);
                  }}
                >
                  <Share />
                </span>

                <span
                  className={`xl:ml-0 lg:mt-0 max-md:mt-0 max-md:ml-4 max-lg:mt-0 max-lg:ml-4 lg:ml-4 cursor-pointer ${
                    hasF ? "text-aquaBlue" : "text-customGray"
                  }`}
                  ref={saveBtnRef}
                  onClick={() => {
                    if (getTokenFromCookie()) {
                      setShowList(true);
                    } else {
                      location.href = "/login";
                    }
                  }}
                >
                  <Save />
                </span>
              </div>
            </div>
          </div>

          <div className="order-2 sm:order-1 w-full px-4 max-md:px-0 max-lg:px-0">
            <p className="text-customGray text-xl max-md:mt-2 max-md:text-sm max-md:font-extralight">
              {data?.data?.type_title}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-customGray mt-6 lg:grid max-lg:grid max-md:hidden">
              {Object.entries(productAttributes)
                .slice(0, 3)
                .map(([key, details]) => (
                  <div key={key}>
                    {details?.map((detail, index) => (
                      <p key={index} className="font-extralight">
                        {detail?.title}.............{" "}
                        <span className="font-medium">{detail?.value}</span>
                      </p>
                    ))}
                  </div>
                ))}
              {Object.entries(productAttributes)?.length > 3 && (
                <a
                  href="#"
                  className="text-customRed"
                  onClick={(e) => {
                    setshowDetailes(!showDetailes);
                    e.preventDefault();
                    if (specsRef.current) {
                      const yOffset = -100;
                      const y =
                        specsRef.current.getBoundingClientRect().top +
                        window.pageYOffset +
                        yOffset;
                      window.scrollTo({ top: y, behavior: "smooth" });
                    }
                  }}
                >
                  نمایش بیشتر
                </a>
              )}
            </div>

            <div className="mt-10 max-lg:hidden">
              <Summary
                des={data?.data?.description}
                descriptionRef={descriptionRef}
              />
            </div>

            {quantityInStock != 0 ? (
              <div className="w-full mt-6 p-2 flex flex-col items-center sm:items-end max-md:hidden">
                <div className="w-full sm:w-[70%]  md:w-full ">
                  <div className="w-full flex justify-between text-customGray font-light max-md:hidden">
                    <p>قیمت</p>
                    <div className="flex items-center">
                      <p
                        className={`${
                          data?.data?.main_price_formatted !==
                            data?.data?.price_formatted && "line-through"
                        }`}
                      >
                        {data?.data?.main_price_formatted}
                      </p>{" "}
                      {!calculatePriceDrop(
                        data?.data?.main_price,
                        data?.data?.price
                      ) && (
                        <p className="mr-2 text-customRed text-[10px] font-medium">
                          {calculatePriceDrop(
                            data?.data?.main_price,
                            data?.data?.price
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  {data?.data?.main_price_formatted !=
                    data?.data?.price_formatted && (
                    <div className="w-full flex justify-between text-customGray font-medium cursor-pointer">
                      <p>قیمت با تخفیف </p>
                      <p className="text-2xl">{data?.data?.price_formatted}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center mt-10 text-customGray max-md:hidden">
                <p className="text-2xl font-normal">اتمام موجودی!</p>
                <p className="mt-2 text-lg font-medium">
                  این محصول به اتمام رسیده است. می‌توانید زنگوله را بزنید تا به
                  محض موجود شدن، به شما خبر دهیم
                </p>
              </div>
            )}

            {quantityInStock != 0 ? (
              <>
                <div className="w-full flex justify-center sm:justify-end mt-6 max-md:hidden">
                  <div className="w-[60%]"></div>
                </div>

                <div className="w-full flex justify-center sm:justify-end mt-2 max-md:hidden ">
                  {(
                    Token ? quantity === 0 : quantity === 0 && !localQuantity
                  ) ? (
                    <>
                      <button
                        id="add-to-cart-button"
                        onClick={handleAddToCart}
                        disabled={loadingProduct}
                        className={`flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 bg-customRed text-white font-bold xl:text-xl max-lg:text-lg lg:text-lg py-4 px-12 rounded-full transition`}
                        aria-label="افزودن به سبد خرید"
                      >
                        <div className="w-6 h-6 flex items-center justify-center">
                          {loadingProduct && (
                            <div className="w-5 h-5 border-4 border-t-transparent border-dotted border-white rounded-full animate-spin mx-auto"></div>
                          )}
                        </div>
                        <Card aria-hidden="true" />
                        <span className="">افزودن به سبد خرید</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <div
                        id="quantity-control"
                        className="flex justify-between items-center border rounded-full py-2 px-12 min-w-[320px]"
                      >
                        <div className="flex items-center font-light w-28 h-12 justify-between">
                          <button
                            disabled={
                              loadingProduct ||
                              loadingRemove ||
                              (!Token
                                ? data?.data?.max_number <= localQuantity
                                : data?.data?.max_number <= quantity)
                            }
                            className="ml-4 font-light disabled:cursor-not-allowed text-customGray text-2xl disabled:text-gray-400 cursor-pointer"
                            onClick={handleAddToCart}
                          >
                            +
                          </button>

                          <div className="text-2xl w-8 flex items-center justify-center text-center text-customGray">
                            {loadingProduct || loadingRemove ? (
                              <span className="w-6 h-6 border-4 border-aquaBlue border-t-transparent rounded-full animate-spin"></span>
                            ) : !Token ? (
                              <div className="flex flex-col font-light">
                                <span>{localQuantity}</span>
                                {data?.data?.max_number <= localQuantity && (
                                  <span className="text-sm text-customRed">
                                    حداکثر
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="flex flex-col font-light">
                                <span>{quantity}</span>
                                {data?.data?.max_number <= quantity && (
                                  <span className="text-sm text-customRed">
                                    حداکثر
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          {quantity == 1 || localQuantity == 1 ? (
                            <button
                              disabled={loadingProduct || loadingRemove}
                              className="text-customRed disabled:cursor-not-allowed mr-4 cursor-pointer"
                              onClick={() => {
                                handleRomeveProduct();
                              }}
                            >
                              <Delete />
                            </button>
                          ) : (
                            <button
                              disabled={loadingProduct || loadingRemove}
                              className="mr-4 disabled:cursor-not-allowed text-customGray text-2xl cursor-pointer"
                              onClick={handleRomeveProduct}
                            >
                              -
                            </button>
                          )}
                        </div>

                        <div className="mr-8 text-sm text-customGray text-center max-lg:text-xs">
                          <p>در سبد شما قرار گرفت</p>
                          <Link
                            id="view-cart-button"
                            href="/cart"
                            className="text-aquaBlue cursor-pointer"
                          >
                            مشاهده سبد خرید
                          </Link>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="w-full flex justify-center sm:justify-center mt-2 max-md:hidden">
                <button className="bg-customRed text-lg font-bold items-center text-white mt-2 py-3 w-full max-w-[320px] flex justify-center rounded-lg">
                  <Alert />
                  <p className="mr-3">خبرم کنید</p>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 max-lg:block hidden">
          <Summary
            des={data?.data?.description}
            descriptionRef={descriptionRef}
          />
        </div>
        {data?.data?.related != 0 && (
          <div className="mt-16 max-md:mt-4 max-lg:mt-9">
            <div className="flex justify-between items-center ">
              <p className="text-customGray font-bold text-2xl  max-md:text-base max-md:font-black">
                کتاب های مرتبط
              </p>
              <div className="flex gap-3">
                <p
                  className={`py-1 px-4 border border-lightGrayBlue rounded-2xl cursor-pointer ${
                    isBeginning ? "opacity-50 cursor-not-allowed" : ""
                  } custom-prev`}
                >
                  <ArrowRight />
                </p>
                <p
                  className={`py-1 px-4 border border-lightGrayBlue rounded-2xl cursor-pointer ${
                    isEnd ? "opacity-50 cursor-not-allowed" : ""
                  } custom-next`}
                >
                  <ArrowLeftt />
                </p>
              </div>
            </div>
            <div className="flex mt-7 max-lg:mt-6">
              <Swiper
                modules={[Navigation, Autoplay]}
                slidesPerView={4}
                navigation={{
                  nextEl: ".custom-next",
                  prevEl: ".custom-prev",
                }}
                pagination={{ clickable: true }}
                onSlideChange={(swiper) => {
                  setIsBeginning(swiper.isBeginning);
                  setIsEnd(swiper.isEnd);
                }}
                breakpoints={{
                  300: { slidesPerView: 2 },

                  320: { slidesPerView: 2.5 },
                  640: { slidesPerView: 3 },
                  1024: { slidesPerView: 3 },
                  1280: { slidesPerView: 4 },
                }}
              >
                {data?.data?.related?.map((item: BookItem, index: number) => (
                  <SwiperSlide key={index}>
                    <BoxProduct
                      key={index}
                      id={item.id}
                      src={item?.media_files}
                      title={item?.title}
                      main_price_formatted={item?.main_price_formatted}
                      price_formatted={item?.price_formatted}
                      price={item?.price}
                      main_price={item?.main_price}
                      page={1}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        )}
        <div className="flex mt-10 justify-between xl:gap-x-[231px] lg:gap-20  max-lg:gap-4 max-lg:mt-9">
          <div className="w-full lg:w-[746px] ">
            <p className="text-customGray text-2xl font-bold max-md:text-sm max-md:font-medium">
              توضیحات
            </p>
            <div>
              <div
                className={`text-justify leading-9 text-base lg:text-lg text-customGray font-extralight max-lg:mt-6 ${
                  !isExpanded ? "line-clamp-6" : ""
                }`}
                ref={descriptionRef}
                dangerouslySetInnerHTML={{
                  __html: data?.data?.description || "",
                }}
              />

              {hasLongDescription && (
                <>
                  {!isExpanded && (
                    <button
                      onClick={toggleDescription}
                      className="text-customRed text-sm font-light"
                    >
                      مشاهده بیشتر
                    </button>
                  )}
                  {isExpanded && (
                    <button
                      onClick={toggleDescription}
                      className="text-customRed text-sm font-light"
                    >
                      مشاهده کمتر
                    </button>
                  )}
                </>
              )}
            </div>

            {productAttributes &&
              Object.keys(productAttributes)?.length > 0 && (
                <div className="mt-19 max-md:mt-9 max-lg:mt-9 `" ref={specsRef}>
                  <p className="text-customGray text-2xl font-bold max-md:text-base max-md:font-medium">
                    مشخصات فنی
                  </p>

                  <div
                    className={`mt-5 w-fit border rounded-lg grid max-lg:mt-6 ${gridClass} max-md:hidden`}
                  >
                    {Object.entries(productAttributes)
                      .slice(0, 3)
                      .map(([key, details]) => (
                        <div key={key}>
                          {details?.slice(0, 1)?.map((detail, index) => (
                            <div key={index} className="font-extralight">
                              <div className="border-l py-2 max-md:py-1 xl:px-6 lg:px-3 lg:text-sm flex">
                                <div className="flex flex-col mr-4 text-customGray">
                                  <span className="font-extralight text-sm line-clamp-1">
                                    {detail?.title}
                                  </span>
                                  <span className="font-light line-clamp-1">
                                    {detail?.value}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}

                    {Object.entries(productAttributes)?.length > 3 && (
                      <div
                        className="flex justify-center items-center xl:text-lg lg:text-sm font-light
                             text-customRed bg-light-gray cursor-pointer"
                        onClick={() => setshowDetailes(!showDetailes)}
                      >
                        {!showDetailes ? "سایر مشخصات" : "بستن مشخصات"}
                      </div>
                    )}
                  </div>

                  {Object.entries(productAttributes)
                    .slice(0, 3)
                    .map(([key, details]) => (
                      <div key={key}>
                        {details?.map((detail, index) => (
                          <div
                            key={index}
                            className="font-extralight hidden max-md:block"
                          >
                            <div className="border-l  py-2 flex ">
                              <div className="flex flex-row mr-4 text-customGray items-center">
                                <span className="font-extralight text-xs line-clamp-1">
                                  {detail?.value}
                                </span>
                                <span>................</span>
                                <span className="font-light line-clamp-1">
                                  {detail?.title}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}

                  <div
                    className={`transition-all duration-300 overflow-hidden ${
                      showDetailes
                        ? "max-h-[1000px] opacity-100"
                        : "max-h-0 opacity-0"
                    } grid grid-cols-1 gap-3 text-customGray mt-6`}
                  >
                    {Object.entries(productAttributes)?.map(
                      ([key, details]) => (
                        <div key={key}>
                          {details?.map((detail, index) => (
                            <p key={index} className="font-extralight">
                              {detail?.title}: ....................{" "}
                              <span className="font-medium">
                                {detail?.value}
                              </span>
                            </p>
                          ))}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {data?.data?.collections != 0 && (
              <>
                <p className="text-xl mt-14 max-md:mt-8 max-md:text-base max-md:font-medium  font-normal text-customGray max-lg:mt-9">
                  لیست‌هایی که این محصول در آنها است
                </p>
                {data?.data?.collections?.map((item: Collection) => (
                  <p key={item.id} className="mt-2 flex items-end max-lg:mt-6">
                    {/* <img
                    className="h-[30px] w-[30px] rounded-full ml-3"
                    src={item.media_files[0].main_link}
                    alt={item.title}
                  /> */}
                    <Link
                      href={`/collections/show/${item?.id}`}
                      className="hover:text-aquaBlue text-lg max-md:text-sm max-md:font-extralight  mt-2 text-customGray font-extralight transition-colors delay-150"
                    >
                      {item?.title}
                    </Link>
                  </p>
                ))}
              </>
            )}
            {data?.data?.creators?.length != 0 && (
              <div className="mt-14 max-lg:mt-9 ">
                <p className="text-customGray text-2xl font-bold max-md:text-base max-md:font-medium">
                  پدیدآورندگان
                </p>
                <div className="mt-5 flex gap-3 max-lg:mt-6 ">
                  {data?.data?.creators?.map((item: CreatorData) => (
                    <Creators key={item?.id} data={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
          <AddToCart
            LocalBuy={localQuantity}
            data={data}
            quantity={quantity}
            handleAddToCart={handleAddToCart}
            loadingProduct={loadingProduct}
            handleRomeveProduct={handleRomeveProduct}
            loadingRemove={loadingRemove}
          />
        </div>

        <div className="mt-14">
          {/* هدر */}
          <div className="w-full flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <p className="text-xl sm:text-2xl font-semibold text-aquaBlue">
              نظرات و امتیازات
            </p>
            {dataComment?.data?.comments?.length ? (
              <p className="text-customGray text-sm font-light">
                {dataComment?.data?.comments?.length} نفر (100% از خریداران) ،
                خرید این کتاب را توصیه کرده اند
              </p>
            ) : null}
          </div>

          <hr className="mt-6" />

          {/* دکمه ثبت نظر و امتیاز */}
          <div className="mt-10 flex justify-between">
            <div>
              {dataComment?.data?.comments?.length ? (
                <p className="text-customGray font-extralight flex items-center gap-2">
                  <span className="text-xl font-medium">
                    {dataComment?.data?.rate?.rank}
                  </span>
                  از 5 امتیاز
                  <span className="flex">
                    {Array.from({ length: 5 }, (_, i) => {
                      const starValue = i + 1;
                      return (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            dataComment?.data?.rate?.rank >= starValue
                              ? "fill-yellow-400 text-yellow-400"
                              : dataComment?.data?.rate?.rank >= starValue - 0.5
                              ? "fill-yellow-400 text-yellow-400 opacity-50"
                              : "text-gray-300"
                          }`}
                        />
                      );
                    })}
                  </span>{" "}
                  بر اساس نظر {dataComment?.data?.comments?.length} خریدار
                  <Surprise />
                </p>
              ) : (
                <p className="text-customGray font-extralight">
                  هنوز نظری ثبت نشده است
                </p>
              )}
            </div>

            <p
              className="flex items-center cursor-pointer text-customGray font-extralight"
              onClick={() => {
                if (Token) {
                  setShowPopUpComment(true);
                } else {
                  router.push("/login");
                }
              }}
            >
              <span className="ml-2">{/* آیکونت اینجا */}</span>
              ثبت نظر
            </p>
          </div>

          {/* اسلایدر کامنت‌ها با دکمه‌های سفارشی */}
          {dataComment?.data?.comments?.length ? (
            <div className="mt-10 relative">
              {/* دکمه چپ */}
              <button
                onClick={() => swiperRef.current?.slidePrev()}
                className="absolute right-0 top-1/2 -translate-y-1/2 bg-white shadow-lg px-4 py-2 border rounded-xl z-10"
              >
                <svg
                  className="w-full flex items-center"
                  width="12"
                  height="22"
                  viewBox="0 0 12 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M11.1094 10.7656C11.25 10.9062 11.25 11.1406 11.1094 11.2812L0.984375 21.4062C0.84375 21.5469 0.609375 21.5469 0.46875 21.4062C0.328125 21.2656 0.328125 21.0312 0.46875 20.8906L10.3125 11L0.46875 1.15625C0.328125 1.01562 0.328125 0.78125 0.46875 0.640625C0.609375 0.5 0.84375 0.5 0.984375 0.640625L11.1094 10.7656Z"
                    fill="#515869"
                  />
                </svg>{" "}
              </button>

              {/* Swiper */}
              <Swiper
                modules={[Navigation]}
                spaceBetween={24}
                navigation={false}
                loop={false}
                slidesPerView={1}
                breakpoints={{
                  300: { slidesPerView: 2 },
                  320: { slidesPerView: 2.5 },

                  640: { slidesPerView: 1 },
                  768: { slidesPerView: 1.2 },
                  1024: { slidesPerView: 2 },
                  1280: { slidesPerView: 3 },
                }}
                className="px-8"
                onSwiper={(swiper) => (swiperRef.current = swiper)}
              >
                {dataComment?.data?.comments?.map(
                  (comment: CommentData, index: number) => (
                    <SwiperSlide key={comment.id ?? index}>
                      <Comment data={comment} />
                    </SwiperSlide>
                  )
                )}
              </Swiper>

              {/* دکمه راست */}

              <button
                onClick={() => swiperRef.current?.slideNext()}
                className="absolute left-0 top-1/2 -translate-y-1/2 bg-white shadow-lg px-4 py-2 border  z-10 rounded-xl"
              >
                <svg
                  className="w-full flex items-center"
                  width="12"
                  height="22"
                  viewBox="0 0 12 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M0.84375 10.7656L10.9688 0.640625C11.1094 0.5 11.3438 0.5 11.4844 0.640625C11.625 0.78125 11.625 1.01562 11.4844 1.15625L1.64062 11L11.4844 20.8906C11.625 21.0312 11.625 21.2656 11.4844 21.4062C11.3438 21.5469 11.1094 21.5469 10.9688 21.4062L0.84375 11.2812C0.703125 11.1406 0.703125 10.9062 0.84375 10.7656Z"
                    fill="#515869"
                  />
                </svg>
              </button>
            </div>
          ) : null}

          {/* دکمه مشاهده همه نظرها */}
          {dataComment?.data?.comments?.length >= 3 && (
            <div className="flex w-full justify-end mt-6">
              <Link
                href={`/product/${id}/reviews`}
                className="border rounded-lg py-1 px-3 text-lg font-medium text-aquaBlue flex items-center"
              >
                مشاهده همه نظر ها
                <span className="mr-2">
                  <ArrowLeft />
                </span>
              </Link>
            </div>
          )}
        </div>

        {data?.data?.upsell != 0 && (
          <div className="mt-16  max-md:mt-6">
            <div className="flex justify-between items-center">
              <p className="text-customGray font-bold text-2xl max-md:text-base max-md:font-black">
                پیشنهاد فروشندگان
              </p>
              <div className="flex gap-3">
                <p
                  className={`py-1 px-4 border border-lightGrayBlue rounded-2xl cursor-pointer ${
                    isBeginning ? "opacity-50 cursor-not-allowed" : ""
                  } custom-prev`}
                >
                  <ArrowRight />
                </p>
                <p
                  className={`py-1 px-4 border border-lightGrayBlue rounded-2xl cursor-pointer ${
                    isEnd ? "opacity-50 cursor-not-allowed" : ""
                  } custom-next`}
                >
                  <ArrowLeftt />
                </p>
              </div>
            </div>
            <div className="flex mt-7">
              <Swiper
                modules={[Navigation, Autoplay]}
                slidesPerView={4}
                navigation={{
                  nextEl: ".custom-next",
                  prevEl: ".custom-prev",
                }}
                pagination={{ clickable: true }}
                onSlideChange={(swiper) => {
                  setIsBeginning(swiper.isBeginning);
                  setIsEnd(swiper.isEnd);
                }}
                breakpoints={{
                  300: { slidesPerView: 2 },

                  320: { slidesPerView: 2.5 },
                  640: { slidesPerView: 3 },
                  1024: { slidesPerView: 3 },
                  1280: { slidesPerView: 4 },
                }}
              >
                {data?.data?.upsell?.map((item: BookItem, index: number) => (
                  <SwiperSlide key={index}>
                    <BoxProduct
                      key={index}
                      id={item.id}
                      src={item?.media_files}
                      title={item?.title}
                      main_price_formatted={item?.main_price_formatted}
                      price_formatted={item?.price_formatted}
                      price={item?.price}
                      main_price={item?.main_price}
                      page={1}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        )}
        <div className="mt-36 max-md:mt-14 max-md:border  max-md:py-3  rounded-2xl max-lg:mt-9">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-5 lg:gap-0 max-lg:flex-row ">
            <div>
              <p className="text-2xl font-bold text-customGray max-md:text-base">
                لیست‌هایی برای ایده گرفتن
              </p>
              <p className="mt-2 font-light text-customGray max-md:text-sm">
                لیست شده با ❤️ توسط {title?.value || ""}
              </p>
            </div>

            <Link
              href={"/collections/list"}
              className="text-lg max-md:hidden  text-customRed font-medium border flex  cursor-pointer bg-light-gray items-center justify-evenly border-customRed rounded-full py-2 px-8"
            >
              مشاهده همه لیست‌ها
            </Link>
          </div>
          <div className="mt-9 max-lg:mt-6  max-md:mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4  gap-8 px-5 max-md:mb-0 mb-20">
            {collection?.data?.length > 0 &&
              collection?.data
                ?.slice(0, 4)
                ?.map((item: CollectionData, index: number) => (
                  <div
                    key={index}
                    className={index === 3 ? "hidden lg:block" : ""}
                  >
                    <CollectionListBox key={item?.id} data={item} />
                  </div>
                ))}
          </div>
          <div className="w-full  justify-center max-md:flex hidden">
            <Link
              href={"/collections/list"}
              className="text-base max-md: mt-4 max-md:w-[204px] max-md:h-[38px]  text-customRed font-medium border flex  cursor-pointer bg-light-gray items-center justify-evenly border-customRed rounded-full py-2"
            >
              مشاهده همه لیست‌ها
            </Link>
          </div>
        </div>
        <div className="max-md:mt-8 max-lg:mt-9">
          <LastSean />
        </div>
      </div>
      <div className="fixed bottom-0 text-white w-full z-[66] hidden max-md:block">
        <div className="px-3 py-2 shadow-lg w-full bg-light-gray grid grid-cols-2 items-center rounded-lg">
          <div className="flex flex-col items-center">
            {quantityInStock != 0 ? (
              <>
                {(Token ? quantity === 0 : quantity === 0 && !localQuantity) ? (
                  <button
                    onClick={handleAddToCart}
                    disabled={loadingProduct}
                    className="flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 bg-customRed text-white font-bold text-sm  max-sm:text-[10px] rounded-md transition px-4 py-2 w-full"
                    aria-label="افزودن به سبد خرید"
                  >
                    {loadingProduct && (
                      <div className="w-5 h-5 text-xs border-4 border-t-transparent border-dotted border-white rounded-full animate-spin"></div>
                    )}
                    <Card aria-hidden="true" />
                    <span>افزودن به سبد خرید</span>
                  </button>
                ) : (
                  <div className="flex justify-between border rounded-full py-2 px-4 text-customGray w-full min-h-[50px] items-center">
                    <button
                      disabled={
                        loadingProduct ||
                        loadingRemove ||
                        (!Token
                          ? data?.data?.max_number <= localQuantity
                          : data?.data?.max_number <= quantity)
                      }
                      className="text-xl cursor-pointer disabled:cursor-not-allowed disabled:text-gray-400"
                      onClick={handleAddToCart}
                    >
                      +
                    </button>
                    <div className="flex flex-col items-center min-w-[30px]">
                      <p className="text-sm">
                        {loadingProduct || loadingRemove ? (
                          <div className="w-5 h-5 border-4 border-t-transparent border-dotted border-customRed rounded-full animate-spin"></div>
                        ) : !Token ? (
                          localQuantity
                        ) : (
                          quantity
                        )}
                      </p>
                      {!loadingProduct &&
                        !loadingRemove &&
                        (!Token
                          ? data?.data?.max_number <= localQuantity
                          : data?.data?.max_number <= quantity) && (
                          <span className="text-xs text-customRed">حداکثر</span>
                        )}
                    </div>
                    {quantity === 1 || localQuantity === 1 ? (
                      <button
                        disabled={loadingProduct || loadingRemove}
                        className="text-customRed cursor-pointer disabled:cursor-not-allowed"
                        onClick={handleRomeveProduct}
                      >
                        <Delete />
                      </button>
                    ) : (
                      <button
                        disabled={loadingProduct || loadingRemove}
                        className="text-xl cursor-pointer disabled:cursor-not-allowed"
                        onClick={handleRomeveProduct}
                      >
                        -
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <button className="bg-customRed text-sm font-bold items-center text-white py-2 w-full flex justify-center rounded-md">
                <Alert />
                <p className="mr-2">خبرم کنید</p>
              </button>
            )}
          </div>

          <div className="flex flex-col items-end mt-4">
            {quantityInStock != 0 ? (
              <>
                {data?.data?.price_formatted !==
                  data?.data?.main_price_formatted && (
                  <div className="flex items-center">
                    <span className="text-customRed ml-1 font-medium text-[10px]">
                      {data?.data?.main_price !== data?.data?.price &&
                        calculatePriceDrop(
                          data?.data?.main_price,
                          data?.data?.price
                        )}
                    </span>
                    <p className="text-CloudGray text-[10px] font-light line-through">
                      {data?.data?.main_price_formatted}
                    </p>
                  </div>
                )}
                <p className="text-customGray text-xs font-medium">
                  {data?.data?.price_formatted}
                </p>
              </>
            ) : (
              <div className="text-customGray text-xs font-medium text-center">
                <p>اتمام موجودی!</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {showPopUpComment && (
        <SendCommentPopUp
          refetch={refetchComment}
          productId={id as string}
          src={data?.data?.media_files?.[0]?.main_link}
          title={data?.data?.title}
          setShow={setShowPopUpComment}
        />
      )}
      {showList && (
        <SelectList
          refetch={refetch}
          isOpen={showList}
          setIsOpen={setShowList}
          id={id as string}
          data={getAllListData}
          isLoading={getAllListLoading}
          setCreateList={setCreateList}
          onLiked={() => {
            setHasF(true);
            setLikeTooltip({
              visible: true,
              message: "به لیست اضافه شد",
              anchor: saveBtnRef.current,
            });
          }}
        />
      )}
      {createList && (
        <ShowList
          isOpen={createList}
          setIsOpen={setCreateList}
          prevSet={setShowList}
          refetch={refetch}
        />
      )}
      {likeTooltip.visible && (
        <Tooltip
          message={likeTooltip.message}
          anchorEl={likeTooltip.anchor}
          onClose={() =>
            setLikeTooltip((prev) => ({ ...prev, visible: false }))
          }
        />
      )}
      {showShareTooltip && (
        <Tooltip
          message="متن با موفقیت کپی شد"
          anchorEl={shareBtnRef.current}
          onClose={() => setShowShareTooltip(false)}
        />
      )}
    </div>
  );
}
