"use client";
import Add from "@/components/icons/Add";
import CartBank from "@/components/icons/CartBank";
import IconSend from "@/components/icons/IconSend";
import Surprise from "@/components/icons/Surprise";
import OrderHowShipping from "@/components/Shippping/OrderHowShiping";
import Step from "@/components/Shippping/Step";
import NextBuy from "@/components/Skeleton/NextBuy";
import SkeletonStep from "@/components/Skeleton/SkeletonStep";
import { createCheckoutSession } from "@/utils/api/checkout";
import { applyDiscount } from "@/utils/api/discount";
import { deleteDiscount } from "@/utils/api/deleteDiscount";
import { getCart } from "@/utils/api/getCart";
import { getLogoSrc } from "@/utils/helper/getLogoSrc";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Loader2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useSettings } from "@/context/SettingsContext";
import { getTokenFromCookie } from "@/utils/helper/getCooki";

const Page: React.FC = () => {
  const [off, setOff] = useState<boolean>(false);
  const [offValue, setOffValue] = useState<string>("");
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [isApplyingDiscount, setIsApplyingDiscount] = useState<boolean>(false);
  const [isRemovingDiscount, setIsRemovingDiscount] = useState<boolean>(false);
  const [isRefreshingCart, setIsRefreshingCart] = useState<boolean>(false);
  const isMutatingDiscount = isApplyingDiscount || isRemovingDiscount;
  const isUpdatingCart = isMutatingDiscount || isRefreshingCart;
  const router = useRouter();
  const { settings } = useSettings();
  const logoSrc = getLogoSrc(settings);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["cart"],
    queryFn: getCart,
    refetchOnWindowFocus: false,
    refetchInterval: false,
    gcTime: 0, 
    staleTime: 0,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Validate cart and redirect if necessary
  useEffect(() => {
    if (!isLoading && data?.data) {
      const items = data.data.items || [];
      const totalItems = data.data.old_total_items || 0;
      
      // Check if cart is empty
      if (items.length === 0 && totalItems === 0) {
        toast.error("سبد خرید شما خالی است");
        router.push("/cart");
        return;
      }

      // Check if user has selected address
      if (!data.data.address_id) {
        toast.error("انتخاب آدرس الزامی می‌باشد");
        router.push("/shipping");
        return;
      }

      // Check for stock issues
      const hasStockIssue = items.some(
        (item: { quantity: number; max_number: number; in_stock_count: number }) =>
          item.quantity > item.max_number || item.quantity > item.in_stock_count
      );

      if (hasStockIssue) {
        toast.error("برخی از محصولات موجودی کافی ندارند");
        router.push("/cart");
        return;
      }
    }
  }, [data, isLoading, router]);

  // Validate user authentication
  useEffect(() => {
    if (!getTokenFromCookie()) {
      toast.error("برای ادامه خرید باید وارد حساب کاربری خود شوید");
      router.push("/login?redirect=true");
    }
  }, [router]);

  const handleDiscount = async () => {
    if (!offValue.trim()) {
      toast.error("لطفاً کد تخفیف را وارد کنید");
      return;
    }

    setIsApplyingDiscount(true);
    setIsRefreshingCart(true);
    try {
      const res = await applyDiscount(offValue);
      if (!res.success) {
      } else {
        await refetch();
        setOffValue("");
        setOff(false);
      }
    } catch (error) {
      console.error('Error applying discount:', error);
    } finally {
      setIsApplyingDiscount(false);
      setIsRefreshingCart(false);
    }
  };

  const handlePayment = async () => {
    if (isProcessingPayment) return;

    // Validate cart before payment
    if (!data?.data?.items || data.data.items.length === 0) {
      toast.error("سبد خرید شما خالی است");
      router.push("/cart");
      return;
    }

    if (!data.data.address_id) {
      toast.error("انتخاب آدرس الزامی می‌باشد");
      router.push("/shipping");
      return;
    }

    setIsProcessingPayment(true);
    try {
      const res = await createCheckoutSession();
      if (res.success && res.data?.action) {
        window.location.href = res.data.action;
      } else {
        toast.error("خطا در ایجاد جلسه پرداخت");
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error("خطا در پرداخت. لطفاً دوباره تلاش کنید");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleRemoveDiscount = async () => {
    if (isRemovingDiscount) return;
    setIsRemovingDiscount(true);
    setIsRefreshingCart(true);
    try {
      const res = await deleteDiscount(offValue);
      if (!res.success) {
        toast.error(res.data?.message || "خطا در حذف کد تخفیف");
      } else {
        await refetch();
        setOff(false);
        setOffValue("");
      }
    } catch (error) {
      console.error('Error removing discount:', error);
    } finally {
      setIsRemovingDiscount(false);
      setIsRefreshingCart(false);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full hidden md:flex flex-col items-center justify-center mt-16 max-md:mt-0 pb-8">
        {/* لوگو */}
        <div className="mt-20 hidden lg:block animate-pulse">
          <div className="w-[163px] h-[57px] bg-gray-300 rounded"></div>
        </div>

        <SkeletonStep />
        
        <div className="mt-14 max-md:mt-0 border rounded-2xl max-md:border-0 w-full max-w-[1294px] py-9 max-md:py-0 px-6 grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-4 pb-4 max-md:pb-4 gap-8">
          <div className="text-customGray xl:col-span-3 lg:col-span-3">
            {/* Back button for mobile */}
            <div className="hidden items-center max-md:flex text-customGray mb-8 animate-pulse">
              <div className="w-4 h-4 bg-gray-300 rounded"></div>
              <div className="w-16 h-4 bg-gray-300 rounded mr-4"></div>
            </div>

            {/* Payment method section */}
            <div className="mb-2 w-24 h-6 bg-gray-300 rounded animate-pulse"></div>
            <div className="bg-lightBlueGray rounded-2xl max-md:rounded-xl py-8 px-7 flex max-md:py-3 animate-pulse">
              <div className="w-6 h-6 bg-gray-300 rounded"></div>
              <div className="w-64 h-5 bg-gray-300 rounded mr-3"></div>
            </div>

            {/* Order summary section */}
            <div className="text-lg mt-4 font-medium max-md:text-sm max-md:font-medium w-24 h-6 bg-gray-300 rounded animate-pulse"></div>
            <div className="mt-2 bg-lightBlueGray rounded-2xl p-7 max-md:rounded-xl max-md:py-6 max-md:px-4 animate-pulse">
              <div className="flex max-md:flex-col">
                <div className="flex items-center">
                  <div className="w-6 h-6 bg-gray-300 rounded"></div>
                  <div className="w-32 h-5 bg-gray-300 rounded mr-2"></div>
                </div>
                <div className="w-1 h-5 bg-gray-300 mx-3 max-md:hidden"></div>
                <div className="w-40 h-5 bg-gray-300 rounded max-md:mt-2"></div>
              </div>
              <div className="mt-10">
                <div className="font-light text-base max-md:flex max-md:justify-between items-center max-md:text-sm max-md:font-light w-48 h-5 bg-gray-300 rounded"></div>
              </div>
              <div className="mt-2 rounded-2xl py-5 px-4 bg-lightBlueGray overflow-x-auto">
                <div className="flex gap-4 min-w-max">
                  {Array(3)
                    .fill(0)
                    .map((_, index) => (
                      <div
                        key={index}
                        className="w-32 h-20 bg-gray-300 rounded-xl animate-pulse"
                      ></div>
                    ))}
                </div>
              </div>
            </div>

            {/* Discount section */}
            <div className="mt-4 bg-lightBlueGray rounded-2xl py-7 max-md:py-2 max-md:px-4 max-md:rounded-xl px-12 animate-pulse">
              <div className="flex justify-between items-center">
                <div className="w-24 h-6 bg-gray-300 rounded"></div>
                <div className="w-20 h-5 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>

          {/* Right sidebar skeleton */}
          <div className="bg-lightBlueGray py-8 px-4 rounded-2xl flex flex-col text-customGray h-fit top-2 sticky xl:col-span-1 lg:col-span-2 animate-pulse">
            <div className="flex justify-between font-extralight">
              <div className="w-32 h-4 bg-gray-300 rounded"></div>
              <div className="w-20 h-4 bg-gray-300 rounded"></div>
            </div>
            <div className="flex justify-between mt-1 font-medium">
              <div className="w-24 h-5 bg-gray-300 rounded"></div>
              <div className="w-24 h-5 bg-gray-300 rounded"></div>
            </div>
            <div className="my-6 w-full h-px bg-gray-300"></div>
            <div className="flex justify-between mt-1 font-light text-sm">
              <div className="w-32 h-4 bg-gray-300 rounded"></div>
              <div className="w-16 h-4 bg-gray-300 rounded"></div>
            </div>
            <div className="my-6 w-full h-px bg-gray-300"></div>
            <div className="flex justify-between mt-1 font-medium text-lg">
              <div className="w-20 h-5 bg-gray-300 rounded"></div>
              <div className="w-24 h-5 bg-gray-300 rounded"></div>
            </div>
            <div className="w-full justify-center flex mt-8 lg:mt-9 max-md:hidden">
              <div className="bg-gray-300 rounded-2xl w-full py-3 h-12"></div>
            </div>
          </div>
        </div>

        {/* Mobile payment button skeleton */}
        <div className="hidden max-md:block shadow-black fixed bottom-0 py-2 px-4 bg-light-gray w-full shadow-2xl animate-pulse">
          <div className="flex justify-between items-center">
            <div className="bg-gray-300 text-sm font-bold px-16 py-3 rounded-lg w-24 h-10"></div>
            <div className="flex flex-col">
              <div className="w-24 h-3 bg-gray-300 rounded mb-1"></div>
              <div className="w-20 h-4 bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>

        {/* Bottom info section skeleton */}
        <div className="max-md:px-4 w-full">
          <div className="px-9 py-7 rounded-2xl border mt-4 max-md:mb-[128px] max-md:text-customGray max-md:p-4 max-md:rounded-xl w-full flex items-center animate-pulse">
            <div className="w-6 h-6 bg-gray-300 rounded"></div>
            <div className="mr-3 text-lg font-light max-md:text-xs max-md:font-light w-80 h-5 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if no data
  if (!data?.data) {
    return (
      <div className="w-full flex flex-col items-center justify-center mt-32 max-md:mt-0 pb-8 max-md:pb-0">
        <div className="text-center">
          <p className="text-red-500 mb-4">خطا در بارگذاری اطلاعات پرداخت</p>
          <button 
            onClick={() => router.push("/cart")}
            className="bg-customRed text-white px-6 py-2 rounded-lg hover:bg-red-800"
          >
            بازگشت به سبد خرید
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center justify-center mt-16 max-md:mt-0 pb-8">
      {/* لوگو */}
      <Link href={"/"}>
        <Image
          className="mt-20 hidden lg:block"
          alt="header-logo"
          src={logoSrc || ""}
          width={163}
          height={57}
        />
      </Link>

      <Step currentStep={2} />
      <div className="mt-14 max-md:mt-0 border rounded-2xl max-md:border-0 w-full max-w-[1294px] py-9 max-md:py-0 px-6 grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-4 pb-4 max-md:pb-4 gap-8">
        <div className="text-customGray xl:col-span-3 lg:col-span-3">
          <div
            className="hidden items-center  max-md:flex text-customGray mb-8"
            onClick={() => {
              router.push("/shipping");
            }}
          >
            <ArrowRight />
            <p className="mr-4 text-sm">پرداخت</p>
          </div>

          <p className="mb-2 font-medium text-lg max-md:text-sm max-md:font-medium max-md:mt-4">روش پرداخت</p>
          <div className="bg-lightBlueGray rounded-2xl max-md:rounded-xl py-8 px-7 flex max-md:py-3 ">
            <CartBank />{" "}
            <p className="text-customGray font-light mr-3 max-md:text-sm max-md:font-light">
              پرداخت اینترنتی از طریق شبکه بانکی
            </p>
          </div>
          <p className="text-lg mt-4 font-medium max-md:text-sm max-md:font-medium">خلاصه سفارش</p>
          <div className="mt-2 bg-lightBlueGray rounded-2xl p-7 max-md:rounded-xl max-md:py-6 max-md:px-4">
            <div className="flex max-md:flex-col">
              <div className="flex items-center">
              <IconSend /> <p className="mr-2 max-md:text-sm max-md:font-light"> ارسال بصورت پست پیشتاز </p>{" "}

              </div>
              <span className="text-aquaBlue text-lg mx-3 max-md:hidden">|</span>{" "}
              <p className="max-md:text-xs max-md:font-extralight max-md:mt-2">
                هزینه ارسال( {data.data.old_total_items}مرسوله){" "}
                {data.data.shipping_price_formatted}
              </p>
            </div>
            <div className="mt-10">
              <p className="font-light text-base max-md:flex max-md:justify-between items-center max-md:text-sm max-md:font-light">
                اقلام سبد{" "}
                <span className="font-extralight text-sm max-md:tex-xs max-md:font-extralight">
                  {data.data.old_total_items} محصول
                </span>
              </p>
            </div>
            <div className="mt-2 rounded-2xl py-5 px-4 bg-lightBlueGray overflow-x-auto">
              <div className="flex gap-4 min-w-max">
                {data.data?.items?.map((item: OrderItems, index: number) => (
                  <OrderHowShipping key={index} items={item} />
                ))}
              </div>
            </div>
          </div>

          {/* کارت هدیه */}
          {/* <div className="mt-4 bg-lightBlueGray rounded-2xl py-7 px-12 flex justify-between items-center">
            <p className="text-lg font-light">کارت هدیه</p>
            <p className="text-aquaBlue font-light flex cursor-pointer">
              <span className="ml-3">
                <Add />
              </span>
              افزودن کارت
            </p>
          </div> */}
          <div className="mt-4 bg-lightBlueGray rounded-2xl py-7 max-md:py-2 max-md:px-4  max-md:rounded-xl px-12 ">
            {!data.data.discount_apply ? (
              <>
                <div className="flex justify-between items-center">
                  <p className="text-lg font-light">کد تخفیف</p>
                  {!off && (
                    <p
                      className="text-aquaBlue font-light flex cursor-pointer"
                      onClick={() => {
                        setOff(true);
                      }}
                    >
                      <span className="ml-3">
                        <Add />
                      </span>
                      افزودن کد{" "}
                    </p>
                  )}
                </div>
                {off && (
                  <div className="w-[50%] max-md:w-full max-md:my-2 ">
                    <div className="flex bg-white rounded-lg border px-4 py-2 justify-between">
                      <input
                        type="text"
                        className="outline-none bg-transparent w-[95%]"
                        value={offValue}
                        onChange={(e) => {
                          setOffValue(e.target.value);
                        }}
                        disabled={isApplyingDiscount}
                        placeholder="کد تخفیف خود را وارد کنید"
                      />
                      <button
                        className={`flex text-aquaBlue items-center whitespace-nowrap ${
                          offValue === "" || isApplyingDiscount
                            ? "cursor-not-allowed opacity-50"
                            : "cursor-pointer"
                        }`}
                        onClick={handleDiscount}
                        disabled={offValue === "" || isApplyingDiscount}
                      >
                        {isApplyingDiscount ? (
                          <>
                            <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                            <span className="text-sm">در حال اعمال</span>
                          </>
                        ) : (
                          <>
                            <span className="text-lg ml-2">ثبت</span>
                            <span className="text-aquaBlue">
                              <ArrowLeft></ArrowLeft>
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
                  {isUpdatingCart ? (
                    <div className="h-5 w-56 bg-white/60 rounded animate-pulse" />
                  ) : (
                    <p className="text-aquaBlue text-lg font-medium">
                      تاثیر در قیمت : {data?.data?.discount_apply?.toLocaleString()} تومان
                    </p>
                  )}
                  <button
                    className={`flex items-center text-customRed bg-white rounded-lg px-3 py-1 border hover:bg-red-50 transition ${
                      isRemovingDiscount ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                    onClick={handleRemoveDiscount}
                    disabled={isRemovingDiscount}
                  >
                    {isRemovingDiscount ? (
                      <>
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                        در حال حذف
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4 ml-2" />
                        حذف کد
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
        <div className="bg-lightBlueGray py-8 px-4 rounded-2xl flex flex-col text-customGray h-fit top-2 sticky xl:col-span-1 lg:col-span-2">
          <div className="flex justify-between font-extralight">
            {`قیمت محصول${data.data.old_total_items > 1 ? "ات" : ""} (${
              data.data.old_total_items
            })`}{" "}
            <p>{data?.data?.total_main_price?.toLocaleString()} تومان</p>
          </div>
          {/* <div className="flex justify-between mt-1 font-medium">
            <p>جمع سبد خرید </p>
            <p>{data?.data?.old_total_price?.toLocaleString("fa-IR")} تومان</p>
          </div> */}
          <hr className="my-6" />
          <div className="flex justify-between mt-1 font-light text-sm">
            <p> هزینه ارسال( {data.data.old_total_items} مرسوله) </p>
            {isUpdatingCart ? (
              <span className="h-4 w-24 bg-white/60 rounded animate-pulse" />
            ) : (
              <span className={data.data.is_shipping_free ? "line-through" : ""}>
                {data.data.shipping_price_formatted}
              </span>
            )}
          </div>
          {data.data.is_shipping_free && (
            <div className="flex justify-end w-full">
              <p className={`font-medium text-lg ${data.data.discount_apply ? "text-green-600" : "text-customRed"}`}>ارسال رایگان</p>
            </div>
          )}
          {/* <p className="mt-4 text-sm text-charcoal font-extralight leading-9">
            هزینه ارسال براساس آدرس، زمان تحویل، وزن و حجم مرسوله شما محاسبه شده
          </p> */}
          <hr className="my-6" />
          {isUpdatingCart ? (
            <span className="h-5 w-20 bg-white/60 rounded animate-pulse" />
          ) : (
            <div className={`flex justify-between mt-1 font-medium text-base ${data.data.discount_apply ? "text-green-600" : "text-customRed"}`}>
              <p>سود شما ازین خرید</p>
              <p>{data?.data?.profit?.toLocaleString()} تومان</p>
            </div>
          )}
          <div className="flex justify-between mt-1 font-medium text-lg">
            <p>قابل پرداخت</p>
            {isUpdatingCart ? (
              <span className="h-5 w-28 bg-white/60 rounded animate-pulse" />
            ) : (
              <p>{data.data.old_total_price_formatted}</p>
            )}
          </div>
          <div className="w-full justify-center flex mt-8 lg:mt-9 max-md:hidden">
            <button
              id="payment-button"
              className={`bg-customRed rounded-2xl w-full py-3 text-white text-lg font-bold hover:bg-red-800 transition duration-300 ${
                isProcessingPayment || isUpdatingCart ? "opacity-50 cursor-not-allowed text-sm" : ""
              }`}
              onClick={handlePayment}
              disabled={isProcessingPayment || isUpdatingCart}
            >
              {isProcessingPayment ? "در حال پردازش..." : isUpdatingCart ? "در حال بروزرسانی..." : "پرداخت"}
            </button>
          </div>
        </div>
      </div>
      <div className="hidden max-md:block shadow-black fixed bottom-0 py-2 px-4 bg-light-gray w-full shadow-2xl">
        <div className="flex justify-between items-center">
          <button
            className={`bg-customRed text-sm font-bold px-16 py-3 text-white rounded-lg ${
              isProcessingPayment || isMutatingDiscount ? "opacity-50 cursor-not-allowed" : ""
            }`}
            onClick={handlePayment}
            disabled={isProcessingPayment || isMutatingDiscount}
          >
            {isProcessingPayment ? "در حال پردازش..." : isMutatingDiscount ? "در حال بروزرسانی..." : "پرداخت"}
          </button>
          <div className="flex flex-col">
            <p className="text-[10px] font-light text-customGray 	">
              مبلغ قابل پرداخت
            </p>
            {isMutatingDiscount ? (
              <span className="h-4 w-24 bg-white/60 rounded animate-pulse" />
            ) : (
              <p className="text-xs font-medium	text-darkGray">
                {data.data.total_price_formatted}
              </p>
            )}
          </div>
        </div>
      </div>
 <div className="max-md:px-4 w-full">
 <div className="px-9 py-7 rounded-2xl border mt-4  max-md:mb-[128px] max-md:text-customGray max-md:p-4 max-md:rounded-xl   w-full flex items-center">
        <Surprise />
        <p className="mr-3 text-lg font-light max-md:text-xs max-md:font-light">
          برای دریافت فاکتور، بعد از دریافت سفارش به حساب کاربری و صفحه جزئیات
          سفارش سر بزنید
        </p>
      </div>
 </div>
    </div>
  );
};

export default Page;