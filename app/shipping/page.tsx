"use client";
import ArrowLeft from "@/components/icons/ArrowLeft";
import NewAddress from "@/components/icons/NewAddress";
import BoxAddress from "@/components/Shippping/BoxAddress";
import CreateAddress from "@/components/Shippping/CreateAddress";
import PopupSelectAddress from "@/components/Shippping/PopupSelectAddress";
import Step from "@/components/Shippping/Step";
import NextBuy from "@/components/Skeleton/NextBuy";
import SkeletonStep from "@/components/Skeleton/SkeletonStep";
import { getDefaultAddress } from "@/utils/api/DefualtAddress";
import { getCart } from "@/utils/api/getCart";
import { getShipping } from "@/utils/api/shipping";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { getTokenFromCookie } from "@/utils/helper/getCooki";
import { getAllProducts, getTotalPrice } from "@/utils/helper/setProductBuy";
import OrderHowShipping from "@/components/Shippping/OrderHowShiping";
import { useSettings } from "../../context/SettingsContext";
import { getLogoSrc } from "@/utils/helper/getLogoSrc";
import EditAddress from "@/components/Shippping/editAddress";

interface OrderItems {
  id: string;
  quantity: number;
  max_number: number;
  price_formatted: string;
  in_stock_count: number;
}

interface CartState {
  totalItems: number;
  totalMainPrice: number;
  totalPriceFormatted: string;
  shippingPriceFormatted: string;
  items: OrderItems[];
}

const Page: React.FC = () => {
  const [showPopup, setShowPopup] = useState<boolean>(false);
  const [showEditpopup, setShowEdit] = useState<boolean>(false);
  const [addressId, setAddressId] = useState<string>("");
  const [showCreateAddress, setShowCreateAddress] = useState<boolean>(false);
  const [isAddressUpdating, setIsAddressUpdating] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isRefreshingDefaultAddress, setIsRefreshingDefaultAddress] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [addressError, setAddressError] = useState(false);
  const [cartState, setCartState] = useState<CartState>({
    totalItems: 0,
    totalMainPrice: 0,
    totalPriceFormatted: "0 تومان",
    shippingPriceFormatted: "رایگان",
    items: []
    
  });

  const router = useRouter();
  const { settings } = useSettings();
  const logoSrc = getLogoSrc(settings);
  const queryClient = useQueryClient();

  const isLogin = Boolean(token);

  // Initialize component state
  useEffect(() => {
    const initializeComponent = () => {
      const currentToken = getTokenFromCookie();
      setToken(currentToken);
      
      if (!currentToken) {
        try {
          const products = getAllProducts();
          const totalPrice = getTotalPrice();
          setCartState({
            totalItems: products.length,
            totalMainPrice: totalPrice,
            totalPriceFormatted: `${totalPrice.toLocaleString()} تومان`,
            shippingPriceFormatted: "رایگان",
            items: products
          });
        } catch (error) {
          console.error('Error loading local products:', error);
          setCartState({
            totalItems: 0,
            totalMainPrice: 0,
            totalPriceFormatted: "0 تومان",
            shippingPriceFormatted: "رایگان",
            items: []
          });
        }
      }
      
      setIsInitialized(true);
    };

    initializeComponent();
  }, []);

  // Listen for token changes
  useEffect(() => {
    const checkToken = () => {
      const currentToken = getTokenFromCookie();
      if (currentToken !== token) {
        setToken(currentToken);
        if (currentToken) {
          // User logged in, invalidate queries to refresh data
          queryClient.invalidateQueries({ queryKey: ["cart"] });
          queryClient.invalidateQueries({ queryKey: ["shipping"] });
        } else {
          // User logged out, load local data
          try {
            const products = getAllProducts();
            const totalPrice = getTotalPrice();
            setCartState({
              totalItems: products.length,
              totalMainPrice: totalPrice,
              totalPriceFormatted: `${totalPrice.toLocaleString()} تومان`,
              shippingPriceFormatted: "رایگان",
              items: products
            });
          } catch (error) {
            console.error('Error loading local products after logout:', error);
          }
        }
      }
    };

    window.addEventListener('focus', checkToken);
    return () => window.removeEventListener('focus', checkToken);
  }, [token, queryClient]);

  const {
    data = { data: { items: [], address: null, address_id: null } },
    isLoading,
    isFetched,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["cart"],
    queryFn: getCart,
    refetchOnWindowFocus: false,
    refetchInterval: false,
    gcTime: 0,
    staleTime: 0,
    enabled: isLogin,
    refetchOnMount: "always",
    retryOnMount: true,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // دریافت داده‌های ارسال
  const {
    data: shipping = { data: [] },
    isLoading: loadingShipping,
    refetch: refetchShipping,
  } = useQuery({
    queryKey: ["shipping"],
    queryFn: getShipping,
    refetchOnWindowFocus: false,
    refetchInterval: false,
    gcTime: 0,
    staleTime: 0,
    refetchOnMount: "always",
    retryOnMount: true,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Update cart state when data changes
  useEffect(() => {
    if (isLogin && data?.data) {
      setCartState({
        totalItems: data.data.old_total_items || 0,
        totalMainPrice: data.data.total_main_price || 0,
        totalPriceFormatted: data.data.old_total_price_formatted || "0 تومان",
        shippingPriceFormatted: data.data.shipping_price_formatted || "رایگان",
        items: data.data.items || []
      });
    }
  }, [isLogin, data]);

  // Improved stock validation
  const hasStockIssue = useCallback((): boolean => {
    try {
      if (isLogin && data?.data?.items && data.data.items.length > 0) {
        return data.data.items.some(
          (item: { quantity: number; max_number: number; in_stock_count: number }) =>
            item.quantity > item.max_number || item.quantity > item.in_stock_count
        );
      } else if (!isLogin && cartState.items.length > 0) {
        return cartState.items.some(
          (item: { quantity: number; max_number: number; in_stock_count: number }) =>
            item.quantity > item.max_number || item.quantity > item.in_stock_count
        );
      }
      return false;
    } catch (error) {
      console.error('Error checking stock issues:', error);
      return false;
    }
  }, [isLogin, data, cartState.items]);

  // Validate cart and redirect if necessary
  useEffect(() => {
    if (!isInitialized) return;

    if (!isLogin) {
      if (cartState.items.length <= 0) {
        toast.error("سبد خرید شما خالی است");
        router.push("/cart");
        return;
      }
      return;
    }

    // For logged-in users, wait for data to be stable
    if (!isFetched || isFetching) return;

    const items = data?.data?.items || [];
    const oldTotalItems = data?.data?.old_total_items ?? 0;
    
    if (items.length <= 0 && oldTotalItems <= 0) {
      toast.error("سبد خرید شما خالی است");
      router.push("/cart");
      return;
    }

    // Check for stock issues
    if (hasStockIssue()) {
      toast.error("برخی از محصولات موجودی کافی ندارند");
      router.push("/cart");
      return;
    }
  }, [
    isInitialized,
    isLogin,
    isFetched,
    isFetching,
    data,
    cartState.items,
    hasStockIssue,
    router,
  ]);
  const [loadingDefaultAddress , setLoadingDefaultAddress] = useState<boolean>(false)

  // دریافت آدرس پیش‌فرض و به‌روزرسانی داده‌ها
  useEffect(() => {
    if (isLogin && !loadingShipping && shipping?.data?.[0]?.id && !data?.data?.address_id) {
      const handleDefaultAddress = async () => {
        try {
          setLoadingDefaultAddress(true);
          setIsRefreshingDefaultAddress(true);
          await getDefaultAddress(shipping.data[0].id);
      
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["cart"] }),
            queryClient.invalidateQueries({ queryKey: ["shipping"] }),
          ]);
        } catch (error) {
          console.error("Error fetching default address:", error);
        } finally {
          setLoadingDefaultAddress(false);
          setIsRefreshingDefaultAddress(false);
        }
      };
      
      
      handleDefaultAddress();
    }
  }, [shipping, loadingShipping, isLogin, data?.data?.address_id, queryClient]);

  // Clear address error when an address becomes available/selected
  useEffect(() => {
    if (data?.data?.address_id) {
      setAddressError(false);
    }
  }, [data?.data?.address_id]);

  // لودینگ اسکلتون
  if (isLoading || loadingShipping || !isInitialized) {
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

  // Show error state if no shipping data for logged-in users
  if (isLogin && !loadingShipping && (!shipping?.data || shipping.data.length === 0)) {
    return (
      <div className="w-full flex flex-col items-center justify-center mt-32 max-md:mt-0 pb-8 max-md:pb-0">
        <div className="text-center">
          <p className="text-red-500 mb-4">خطا در بارگذاری اطلاعات ارسال</p>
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
    <div className="w-full flex flex-col items-center justify-center mt-16 max-md:mt-4 pb-8">
      <Link href={"/"}>
        <Image
          className="mt-20 hidden lg:block"
          alt="mehra-logo"
          src={logoSrc || ""}
          width={163}
          height={57}
        />
      </Link>
      <Step currentStep={1} />
      <div className="mt-14 max-md:mt-0 border rounded-2xl max-md:border-0 w-full max-w-[1294px] py-9 max-md:py-0 px-6 grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-4 pb-40 max-md:pb-4 gap-8">
        <div className="pl-0 lg:pl-4 xl:col-span-3 lg:col-span-3">
          <div
            className="hidden items-center max-md:flex text-customGray mb-8"
            onClick={() => {
              router.push("/cart");
            }}
          >
            <ArrowRight />
            <p className="mr-4 text-sm">آدرس و ارسال</p>
          </div>
         
          {loadingDefaultAddress? (
  <div className="bg-lightBlueGray rounded-lg py-3 px-5 text-charcoal border border-lightGrayBlue mt-3 animate-pulse">
    <div className="h-5 bg-gray-300 rounded w-3/4 mb-4"></div>
    <div className="space-y-2">
      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
      <div className="h-3 bg-gray-300 rounded w-2/3"></div>
      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
      <div className="h-3 bg-gray-300 rounded w-3/5"></div>
    </div>
  </div>
) : token && data?.data?.address ? (
  <>
    <div className="flex justify-between mt-[71px] max-md:mt-0">
      <p className="font-medium text-lg text-charcoal max-md:text-sm">آدرس</p>
      <p
        className="text-lg text-aquaBlue font-medium cursor-pointer max-md:text-sm"
        onClick={() => setShowPopup(true)}
      >
        تغییر یا ویرایش
      </p>
    </div>
    {isRefreshingDefaultAddress ? (
      <div className="bg-lightBlueGray rounded-lg py-3 px-5 text-charcoal border border-lightGrayBlue mt-3 animate-pulse">
        <div className="h-5 bg-gray-300 rounded w-1/2 mb-4"></div>
        <div className="space-y-2">
          <div className="h-3 bg-gray-300 rounded w-2/3"></div>
          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
          <div className="h-3 bg-gray-300 rounded w-3/4"></div>
        </div>
      </div>
    ) : (
      <div className={addressError ? "border border-red-500 rounded-2xl" : ""}>
        <BoxAddress data={data.data.address} isLoading={isAddressUpdating} />
      </div>
    )}
    {addressError && <p className="text-red-600 text-sm mt-2">انتخاب آدرس الزامی می‌باشد</p>}
  </>
) : (
  <>
    <p className="mt-8 font-medium text-lg text-charcoal max-md:text-sm">آدرس تحویل سفارش</p>
    <div
      onClick={() => setShowCreateAddress(true)}
      className={`w-full lg:w-[50%] bg-lightBlueGray py-3 px-5 mt-8 rounded-xl flex justify-between cursor-pointer ${addressError ? "border border-red-500" : ""}`}
    >
      <p className="flex">
        <NewAddress />
        <span className="mr-4 text-xl font-medium text-customGray max-md:text-sm">ثبت آدرس</span>
      </p>
      <ArrowLeft />
    </div>
    {addressError && <p className="text-red-600 text-sm mt-2">انتخاب آدرس الزامی می‌باشد</p>}
  </>
)}


          <p id="shipping-title" className="mt-8 text-customGray text-lg font-medium max-md:text-sm">نحوه ارسال</p>
          <div id="shipping-method" className="mt-2 bg-lightBlueGray rounded-2xl border border-[#76D7D7] px-4 py-5 md:py-8 md:px-9 flex flex-col md:flex-row justify-between items-start md:items-center cursor-pointer">
            <p className="text-customGray lg:text-xl md:text-xl md:font-light :font-medium">
              {shipping.data[0]?.title || "ارسال استاندارد"}
            </p>
            <p className="text-customGray font-light max-md:text-xs">
              {shipping.data[0]?.description || "تحویل در 2-3 روز کاری"}
            </p>
          </div>
          <div className="mt-16 max-md:mt-5">
            <div className="w-full flex justify-between items-center text-customGray">
              <p className="text-lg font-medium max-md:text-sm">اقلام سبد</p>
              <Link href={"/cart"} className="text-lg font-extralight max-md:text-xs">
                اصلاح سبد
              </Link>
            </div>
            <div className="mt-2 rounded-2xl py-5 px-4 bg-lightBlueGray overflow-x-auto">
              <div className="flex gap-4 min-w-max">
                {cartState.items.map((item: OrderItems, index: number) => (
                  <OrderHowShipping key={index} items={item} />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-lightBlueGray py-8 px-4 rounded-2xl flex flex-col text-customGray h-fit top-2 sticky lg:col-span-2 xl:col-span-1">
          <div className="flex justify-between font-extralight">
            {`قیمت محصول${cartState.totalItems > 1 ? "ات" : ""} (${cartState.totalItems})`}
            {isRefreshingDefaultAddress ? (
              <span className="h-4 w-24 bg-white/60 rounded animate-pulse"></span>
            ) : (
              <p>{cartState.totalMainPrice.toLocaleString() || 0} تومان</p>
            )}
          </div>
          {/* <div className="flex justify-between mt-1 font-medium">
            <p>جمع سبد خرید</p>
            <p>{data?.data?.old_total_price?.toLocaleString("fa-IR")} تومان</p>
          </div> */}
          <hr className="my-6" />
          <div className="flex justify-between mt-1 font-light text-sm">
            <p>هزینه ارسال ({cartState.totalItems} مرسوله)</p>
            {isRefreshingDefaultAddress ? (
              <span className="h-4 w-20 bg-white/60 rounded animate-pulse"></span>
            ) : (
              <span className={data?.data?.is_shipping_free ? "line-through" : ""}>
                {cartState.shippingPriceFormatted}
              </span>
            )}
          </div>
          {data?.data?.is_shipping_free && (
            <div className="flex justify-end w-full">
              <p className={`font-medium text-lg ${data?.data?.discount_apply ? "text-green-600" : "text-customRed"}`}>ارسال رایگان</p>
            </div>
          )}
          <p className="mt-4 text-sm text-charcoal font-extralight leading-9">
            هزینه ارسال براساس آدرس، زمان تحویل، وزن و حجم مرسوله شما محاسبه شده
          </p>
          <hr className="my-6" />
          <div className="justify-between mt-1 font-medium text-lg  hidden">
            <p>قابل پرداخت</p>
            <p>{cartState.totalPriceFormatted}</p>
          </div>
          {data.data.profit != 0 && (
            <div className={`flex justify-between mt-1 font-medium text-base ${data?.data?.discount_apply ? "text-green-600" : "text-customRed"}`}>
              <p>سود شما ازین خرید</p>
              {isRefreshingDefaultAddress ? (
                <span className="h-5 w-20 bg-white/60 rounded animate-pulse"></span>
              ) : (
                <p>{data?.data?.profit?.toLocaleString()} تومان</p>
              )}
            </div>
          )}
          <div className="flex justify-between mt-1 font-medium text-lg">
            <p>قابل پرداخت</p>
            {isRefreshingDefaultAddress ? (
              <span className="h-5 w-28 bg-white/60 rounded animate-pulse"></span>
            ) : (
              <p>{data.data.old_total_price_formatted}</p>
            )}
          </div>
          <div className="w-full justify-center md:flex mt-8 lg:mt-24 hidden">
            <button
              id="continue-to-payment"
              className="bg-customRed rounded-2xl px-10 w-full py-3 text-white text-lg font-bold hover:bg-red-800 disabled:pointer-events-none disabled:opacity-50"
              disabled={isAddressUpdating || loadingDefaultAddress || isRefreshingDefaultAddress}
              onClick={() => {
                if (token && !data?.data?.address_id) {
                  setAddressError(true);
                } else {
                  router.push("/payment");
                }
              }}
            >
              ادامه
            </button>
          </div>
          {showPopup && (
            <PopupSelectAddress
              setAddressId={setAddressId}
              showEditpopup={showEditpopup}
              setshowEdit={setShowEdit}
              setShowPopup={setShowPopup}
              address_id={data.data.address_id}
              shippingId={shipping?.data[0]?.id}
              refectShipping={refetchShipping}
              refetch={refetch}
              setShowCreateAddress={setShowCreateAddress}
              onAddressSelectionStart={() => setIsAddressUpdating(true)}
              onAddressSelectionEnd={() => setIsAddressUpdating(false)}
            />
          )}
          {showEditpopup && (
            <EditAddress
              setShowPopup={setShowPopup}
              setshowEdit={setShowEdit}
              id={addressId}
              refectShipping={refetchShipping}
              refetch={refetch}
            />
          )}
          {showCreateAddress && (
            <CreateAddress
              Prev={true}
              setShowPopup={setShowPopup}
              refectShipping={refetchShipping}
              shippingId={shipping?.data[0]?.id}
              refetch={refetch}
              setShowCreateAddress={setShowCreateAddress}
              onAddressCreationStart={() => setIsAddressUpdating(true)}
              onAddressCreationEnd={() => setIsAddressUpdating(false)}
            />
          )}
        </div>
      </div>
      <div className="hidden max-md:block fixed bottom-0 py-2 px-4 bg-light-gray w-full shadow-2xl">
        <div className="flex justify-between">
          <button
            id="continue-to-payment-mobile"
            className="bg-customRed text-sm font-bold px-16 py-3 text-white rounded-lg disabled:opacity-50 disabled:pointer-events-none"
            disabled={isAddressUpdating || loadingDefaultAddress || isRefreshingDefaultAddress}
            onClick={() => {
              if (token && !data?.data?.address_id) {
                setAddressError(true);
              } else {
                router.push("/payment");
              }
            }}
          >
            ادامه
          </button>
          <div className="flex flex-col">
            <p className="text-[10px] font-light text-customGray">مبلغ قابل پرداخت</p>
            {isRefreshingDefaultAddress ? (
              <span className="h-4 w-28 bg-white/60 rounded animate-pulse"></span>
            ) : (
              <p className="text-xs font-medium text-darkGray">{cartState.totalPriceFormatted}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;