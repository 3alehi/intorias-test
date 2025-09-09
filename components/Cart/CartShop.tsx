"use client";
import { getCart } from "@/utils/api/getCart";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState, useCallback } from "react";
import EmptyCart from "./EmptyCart";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import DropDown from "../icons/DropDown";
import BoxBuyProduct from "./BoxBuyProduct";
import NextBuy from "../Skeleton/NextBuy";
import BoxBuyProductSkeleton from "../Skeleton/BoxBuyProductSkeleton";
import Link from "next/link";
import DeleteProduct from "../icons/DeleteProduct";
import ChangeToNextBuy from "../icons/ChangeToNextBuy";
import { emptyCart } from "@/utils/api/exptyCart";
import toast from "react-hot-toast";
import { getTokenFromCookie } from "@/utils/helper/getCooki";
import {
  getAllProducts,
  getTotalPrice,
  prevTotalPrice,
} from "@/utils/helper/setProductBuy";
import { useTotalItems } from "@/context/ContextCartShop";

const CartShop: React.FC = () => {
  const [localProduct, setLocalProduct] = useState([]);
  const [status, setStatus] = useState<boolean>(false);
  const [token, setToken] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isLoadingLocal, setIsLoadingLocal] = useState<boolean>(true);

  // Initialize component state
  useEffect(() => {
    const initializeCart = () => {
      const currentToken = getTokenFromCookie();
      setToken(currentToken);

      if (!currentToken) {
        try {
          const products = getAllProducts();
          setLocalProduct(products);
        } catch (error) {
          console.error("Error loading local products:", error);
          setLocalProduct([]);
        }
      }

      setIsInitialized(true);
      setIsLoadingLocal(false);
    };

    initializeCart();
  }, []);

  // Listen for token changes (e.g., login/logout)
  useEffect(() => {
    const checkToken = () => {
      const currentToken = getTokenFromCookie();
      if (currentToken !== token) {
        setToken(currentToken);
        // Refresh data when token changes
        if (currentToken) {
          refetch();
        } else {
          // User logged out, load local data
          try {
            const products = getAllProducts();
            setLocalProduct(products);
          } catch (error) {
            console.error("Error loading local products after logout:", error);
            setLocalProduct([]);
          }
        }
      }
    };

    // Check token on window focus to catch login/logout
    window.addEventListener("focus", checkToken);
    return () => window.removeEventListener("focus", checkToken);
  }, [token]);

  const refreshLocalProducts = useCallback(() => {
    if (!getTokenFromCookie()) {
      try {
        const products = getAllProducts();
        setLocalProduct(products);
      } catch (error) {
        console.error("Error refreshing local products:", error);
        setLocalProduct([]);
      }
    }
  }, []);

  const isLogin = Boolean(token);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["cart"],
    queryFn: getCart,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchOnMount: "always",
    refetchInterval: false,
    gcTime: 0,
    staleTime: 0,
    enabled: isLogin,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const { setTotalItems, totalItems } = useTotalItems();

  // Improved stock validation with proper error handling
  const hasStockIssue = useCallback((): boolean => {
    try {
      if (isLogin && data?.data?.items) {
        return data.data.items.some(
          (item: {
            quantity: number;
            max_number: number;
            in_stock_count: number;
          }) =>
            item.quantity > item.max_number ||
            item.quantity > item.in_stock_count
        );
      }
      return localProduct.some(
        (item: {
          quantity: number;
          max_number: number;
          in_stock_count: number;
        }) =>
          item.quantity > item.max_number || item.quantity > item.in_stock_count
      );
    } catch (error) {
      console.error("Error checking stock issues:", error);
      return false;
    }
  }, [isLogin, data, localProduct]);

  // Update status when data changes
  useEffect(() => {
    if (!isLoading && !isLoadingLocal) {
      setStatus(hasStockIssue());
    }
  }, [isLoading, isLoadingLocal, data, localProduct, hasStockIssue]);

  // Refetch cart when token changes (e.g., after login/logout)
  useEffect(() => {
    if (isLogin && isInitialized) {
      refetch();
    }
  }, [isLogin, isInitialized, refetch]);

  // Show loading skeleton for logged-in users while data is loading
  if (isLogin && isLoading) {
    return (
      <div className="grid grid-cols-[auto_340px] max-md:grid-cols-1">
        <div className="py-6 px-6 flex gap-4 flex-col">
          <div className="flex my-4">
            <div className="h-6 bg-gray-300 rounded w-32 animate-pulse ml-6"></div>
            <div className="h-4 bg-gray-300 rounded w-24 animate-pulse ml-2"></div>
          </div>
          <BoxBuyProductSkeleton />
          <BoxBuyProductSkeleton />
          <BoxBuyProductSkeleton />
        </div>
        <NextBuy />
      </div>
    );
  }

  // Wait for initialization to complete
  if (!isInitialized || isLoadingLocal) {
    return (
      <div className="grid grid-cols-[auto_340px] max-md:grid-cols-1">
        <div className="py-6 px-6 flex gap-4 flex-col">
          <div className="flex my-4">
            <div className="h-6 bg-gray-300 rounded w-32 animate-pulse ml-6"></div>
            <div className="h-4 bg-gray-300 rounded w-24 animate-pulse ml-2"></div>
          </div>
          <BoxBuyProductSkeleton />
          <BoxBuyProductSkeleton />
          <BoxBuyProductSkeleton />
        </div>
        <NextBuy />
      </div>
    );
  }

  // Handle API errors for logged-in users
  if (isLogin && !isLoading && error) {
    return (
      <div className="grid grid-cols-[auto_340px] max-md:grid-cols-1">
        <div className="py-6 px-6 flex gap-4 flex-col">
          <div className="flex justify-center items-center h-32">
            <p className="text-red-500">
              خطا در بارگذاری سبد خرید. لطفاً دوباره تلاش کنید.
            </p>
            <Button
              onClick={() => refetch()}
              className="mr-4 bg-customRed text-white hover:bg-red-800"
            >
              تلاش مجدد
            </Button>
          </div>
        </div>
        <NextBuy />
      </div>
    );
  }

  // Check for empty cart conditions with additional safety checks
  const isLoggedInEmpty =
    isLogin &&
    !isLoading &&
    (!data || !data?.data?.items || data.data.items.length === 0);
  const isLocalEmpty = !isLogin && (!localProduct || localProduct.length === 0);

  if (isLoggedInEmpty || isLocalEmpty) {
    return <EmptyCart />;
  }

  return (
    <>
      {isLogin ? (
        <div className="grid xl:grid-cols-[auto_340px] lg:grid-cols-[auto] max-md:grid-cols-1">
          <div className="py-6 px-6 max-md:px-4 max-md:py-3">
            <div className="flex justify-between items-center">
              <div className="flex">
                <p id="cart-title" className="text-customGray ml-6 font-medium">
                  سبد خرید شما
                </p>
                <p id="cart-item-count" className="text-customGray font-light">
                  {data?.data?.old_total_items || 0} محصول
                </p>
              </div>
              <DropdownMenu dir="rtl">
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="bg-transparent border-none p-0"
                  >
                    <DropDown />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="bg-lightGray w-fit rounded-md shadow-2xl text-sm font-light font-vazirmatn text-customGray absolute left-2 top-[-48px] mt-2 z-50"
                  style={{ minWidth: "150px", maxWidth: "300px" }}
                >
                  <DropdownMenuItem className="cursor-pointer p-2 rounded-md w-full whitespace-nowrap">
                    <ChangeToNextBuy />
                    انتقال به خرید بعدی
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled
                    className="cursor-pointer p-2 rounded-md w-full whitespace-nowrap hover:text-customRed"
                    onClick={async () => {
                      try {
                        const res = await emptyCart();
                        if (res.success) {
                          refetch();
                          setTotalItems(0);
                          toast.success("محصولات با موفقیت حذف شدند");
                        } else {
                          toast.error("خطا در حذف محصولات");
                        }
                      } catch (error) {
                        console.error("Error emptying cart:", error);
                        toast.error("خطا در حذف محصولات");
                      }
                    }}
                  >
                    <DeleteProduct />
                    حذف همه از سبد خرید
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="mt-5 max-md:mt-3 flex flex-col gap-4">
              {(data?.data?.items || []).map((item: ItemForBuy) => (
                <div key={item.id}>
                  <BoxBuyProduct
                    getProduct={refreshLocalProducts}
                    setTotalItems={setTotalItems}
                    item={item}
                    refetch={refetch}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="py-4 pr-5 pl-3 border-r border-lightGrayBlue max-md:">
            <div className="bg-lightBlueGray py-7 rounded-2xl px-4 text-charcoal">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-light">
                    {`قیمت محصول${
                      (data?.data?.old_total_items || 0) > 1 ? "ات" : ""
                    } (${data?.data?.old_total_items || 0})`}
                  </p>
                  <p className="xl:text-lg font-medium mt-2">جمع سبد خرید</p>
                </div>
                <div className="flex flex-col items-end">
                  <p className="text-sm font-light">
                    {(data?.data?.total_main_price || 0).toLocaleString()}تومان
                  </p>
                  <p className="lg:text-lg font-medium mt-2">
                    {data?.data?.old_total_price?.toLocaleString("fa-IR") +
                      "تومان" || "0 تومان"}
                  </p>
                </div>
              </div>
              <p className="my-5 h-1 w-full border-t border-lightGrayBlue border-3"></p>
              {(data?.data?.profit || 0) > 0 && (
                <div className={`flex justify-between text-base font-medium ${data?.data?.discount_apply ? "text-green-600" : "text-customRed"}`}>
                  <p>سود شما از خرید</p>
                  <p>
                    {`(${(
                      ((data?.data?.profit || 0) /
                        (data?.data?.total_main_price || 1)) *
                      100
                    ).toFixed(0)}٪)`}{" "}
                    {data?.data?.profit_formatted || "0 تومان"}
                  </p>
                </div>
              )}
              <div className="w-full justify-center flex items-center mt-9 max-md:hidden">
                <Link
                  id="continue-to-shipping"
                  href={isLogin ? "/shipping" : "/login?redirect=true"}
                  className={`bg-customRed rounded-lg text-white py-3 px-27 hover:bg-red-800 hover:text-gray-200 transition duration-300 ${
                    status ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  ادامه
                </Link>
              </div>
            </div>
            <p className="mt-5 text-sm font-extralight text-charcoal leading-9">
              مبلغ سفارش هنوز پرداخت نشده‌ و در صورت اتمام موجودی، کالاها از سبد
              حذف می‌شوند.
            </p>
          </div>
          <div className="hidden max-md:block fixed bottom-0 py-2 px-4 bg-light-gray w-full shadow-2xl">
            <div className="flex justify-between">
              <Link
                id="continue-to-shipping-mobile"
                href={isLogin ? "/shipping" : "/login?redirect=true"}
                className={`bg-customRed text-white text-sm font-bold px-16 py-3 rounded-lg ${
                  status ? "pointer-events-none opacity-50" : ""
                }`}
              >
                <p className="block max-md:hidden">پرداخت</p>
                <p className="hidden max-md:block">ادامه</p>
              </Link>
              <div className="flex flex-col max-md:hidden">
                <p className="text-[10px] font-light text-customGray">
                  مبلغ قابل پرداخت
                </p>
                <p className="text-xs font-medium text-darkGray">
                  {data?.data?.total_price_formatted || "0 تومان"}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-[auto_340px] max-md:grid-cols-1">
          <div className="py-6 px-6 max-md:py-3">
            <div className="flex justify-between items-center">
              <div className="flex">
                <p id="cart-title" className="text-customGray ml-6 font-medium">
                  سبد خرید شما
                </p>
                <p id="cart-item-count" className="text-customGray font-light">
                  {totalItems} محصول
                </p>
              </div>
              <DropdownMenu dir="rtl">
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="bg-transparent border-none p-0"
                  >
                    <DropDown />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="bg-lightGray w-fit rounded-md shadow-2xl text-sm font-light font-vazirmatn text-customGray absolute left-2 top-[-48px] mt-2 z-50"
                  style={{ minWidth: "150px", maxWidth: "300px" }}
                >
                  <DropdownMenuItem className="cursor-pointer p-2 rounded-md w-full whitespace-nowrap">
                    <ChangeToNextBuy />
                    انتقال به خرید بعدی
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer p-2 rounded-md w-full whitespace-nowrap hover:text-customRed"
                    onClick={() => {
                      try {
                        localStorage.removeItem("buyProduct");
                        refreshLocalProducts();
                        setTotalItems(0);
                        toast.success("محصولات با موفقیت حذف شدند");
                      } catch (error) {
                        console.error("Error clearing local cart:", error);
                        toast.error("خطا در حذف محصولات");
                      }
                    }}
                  >
                    <DeleteProduct />
                    حذف همه از سبد خرید
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="mt-5 max-md:mt-3 flex flex-col gap-4">
              {(localProduct || []).map((item: ItemForBuy) => (
                <div key={item.id}>
                  <BoxBuyProduct
                    item={item}
                    refetch={refetch}
                    getProduct={refreshLocalProducts}
                    setTotalItems={setTotalItems}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="py-4 pr-5 pl-3 border-r border-lightGrayBlue max-md:">
            <div className="bg-lightBlueGray py-7 rounded-2xl px-4 text-charcoal">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-light">
                    {`قیمت محصول${totalItems > 1 ? "ات" : ""} (${totalItems})`}
                  </p>
                  <p className="lg:text-lg font-medium mt-2 max-md:text-sm">
                    جمع سبد خرید
                  </p>
                </div>
                <div className="flex flex-col items-end">
                  <p className="text-sm font-light">
                    {prevTotalPrice().toLocaleString()}تومان
                  </p>
                  <p className="text-lg font-medium max-md:text-sm mt-2">
                    {getTotalPrice().toLocaleString()} تومان
                  </p>
                </div>
              </div>
              <p className="my-5 h-1 w-full border-t border-lightGrayBlue border-3"></p>
              {prevTotalPrice() - getTotalPrice() > 0 && (
                <div className="flex justify-between text-customRed text-base font-medium">
                  <p>سود شما از خرید</p>
                  <p>
                    {`(${(
                      (100 * (prevTotalPrice() - getTotalPrice())) /
                      prevTotalPrice()
                    ).toFixed(0)}٪)`}{" "}
                    {(prevTotalPrice() - getTotalPrice()).toLocaleString()}{" "}
                    تومان
                  </p>
                </div>
              )}
              <div className="w-full justify-center flex items-center mt-9 max-md:hidden">
                <Link
                  id="continue-to-shipping"
                  href={
                    getTokenFromCookie() ? "/shipping" : "/login?redirect=true"
                  }
                  className={`bg-customRed rounded-lg text-white py-3 px-27 hover:bg-red-800 hover:text-gray-200 transition duration-300 ${
                    status ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  ادامه
                </Link>
              </div>
            </div>
            <p className="mt-5 text-sm font-extralight block max-md:hidden text-charcoal leading-9">
              مبلغ سفارش هنوز پرداخت نشده‌ و در صورت اتمام موجودی، کالاها از سبد
              حذف می‌شوند.
            </p>
          </div>
          <div className="hidden z-10 max-md:block fixed bottom-0 py-2 px-4 bg-light-gray w-full shadow-2xl">
            <div className="flex justify-between">
              <Link
                href={isLogin ? "/shipping" : "/login?redirect=true"}
                className="bg-customRed text-white text-sm font-bold px-16 py-3 rounded-lg"
              >
                <p className="block max-md:hidden">پرداخت</p>
                <p className="hidden max-md:block">ادامه</p>
              </Link>
              <div className="flex flex-col max-md:hidden">
                <p className="text-[10px] font-light text-customGray">
                  مبلغ قابل پرداخت
                </p>
                <p className="text-xs font-medium text-darkGray">
                  {getTotalPrice().toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CartShop;
