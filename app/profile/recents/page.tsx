"use client";
import React, { useEffect, useState } from "react";

import LastVisite from "@/components/Profile/LastVisite";
import { motion } from "framer-motion";
import Link from "next/link";
import Back from "@/components/icons/Back";
import { getProducts, removeProductById } from "@/utils/helper/LastSeen";
import { addToCart } from "@/utils/api/addToCart";
import toast from "react-hot-toast";
import { useTotalItems } from "@/context/ContextCartShop";
import { ArrowLeft } from "lucide-react";

const Page: React.FC = () => {
  const [products, setProducts] = useState<ItemForBuy[]>([]);
  const [loadingById, setLoadingById] = useState<Record<string, boolean>>({});
  const { setTotalItems } = useTotalItems();

  useEffect(() => {
    setProducts(getProducts());
  }, []);

  const handleDelete = (id: number | string) => {
    if (loadingById[String(id)]) return;
    removeProductById(Number(id));
    setProducts(getProducts());
  };

  const handleAddToCart = (id: number | string) => {
    const key = String(id);
    if (loadingById[key]) return;
    setLoadingById((s) => ({ ...s, [key]: true }));
    addToCart(Number(id), 1)
      .then((res) => {
        if (res.success) {
          setTotalItems(res.data.total_items);
          toast.success("به سبد خرید اضافه شد");
        } else {
          toast.error("مشکلی پیش آمد");
        }
      })
      .catch(() => toast.error("خطا در افزودن به سبد"))
      .finally(() => setLoadingById((s) => ({ ...s, [key]: false })));
  };

  return (
    <div>
      <>
        <Link href={"/profile/me"} className="hidden max-md:block mt-7 px-4 ">
          <p className="text-text-sm flex text-customGray items-center max-md:text-sm max-md:font-light">
            <Back />
            <span className="mr-4">بازدید‌های اخیر</span>
          </p>
        </Link>
        <div className="flex relative pr-10 max-md:mt-8 max-md:border-b">
          <div className="relative">
            <p className="px-5 cursor-pointer mb-2 text-turquoise">
              بازدید های اخیر{" "}
            </p>
            <motion.div
              layoutId="underline"
              className="absolute rounded-2xl bottom-0 left-0 w-full mt-2 max-md:px-4"
              style={{
                height: "3px",
                backgroundColor: "#36BABB",
              }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </div>
        </div>
        <div className="border max-md:border-none rounded-2xl py-6 px-7 max-md:px-4 flex flex-col gap-2">
          {products.length > 0 ? (
            products.map((item) => (
              <LastVisite
                key={item.id}
                item={item}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <div className="text-center text-gray-500 py-6 h-[500px] flex items-center justify-center flex-col">
              <div className="bg-lightBlueGray rounded-full px-6 py-6">
              <svg width="37" height="37" viewBox="0 0 37 37" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M1.73917 12.2422C4.27042 5.42188 10.8798 0.5 18.6142 0.5C28.5282 0.5 36.6142 8.58594 36.6142 18.5C36.6142 28.4844 28.5282 36.5 18.6142 36.5C13.0595 36.5 8.13761 34.0391 4.83292 30.1719C4.62199 29.8906 4.62199 29.5391 4.90324 29.3281C5.11417 29.1172 5.46574 29.1875 5.67667 29.3984C8.77042 33.0547 13.411 35.375 18.6142 35.375C27.8954 35.375 35.4892 27.8516 35.4892 18.5C35.4892 9.21875 27.8954 1.625 18.6142 1.625C11.2314 1.625 4.97355 6.33594 2.65324 12.875H10.1767C10.4579 12.875 10.7392 13.1562 10.7392 13.4375C10.7392 13.7891 10.4579 14 10.1767 14H1.17667C0.82511 14 0.614173 13.7891 0.614173 13.4375V4.4375C0.614173 4.15625 0.82511 3.875 1.17667 3.875C1.45792 3.875 1.73917 4.15625 1.73917 4.4375V12.2422ZM18.6142 9.5C18.8954 9.5 19.1767 9.78125 19.1767 10.0625V18.2891L25.1532 24.3359C25.3642 24.5469 25.3642 24.8984 25.1532 25.1094C24.9423 25.3203 24.5907 25.3203 24.3798 25.1094L18.1923 18.9219C18.0517 18.8516 18.0517 18.7109 18.0517 18.5V10.0625C18.0517 9.78125 18.2626 9.5 18.6142 9.5Z" fill="#36BABB"/>
</svg>

              </div>
              <p className="text-customGray font-light text-lg mt-2">بازدیدهای اخیر خالیست!</p>
              <p className="mt-1 font-light text-customGray ">در محصولات بگردید و محصول دلخواه خود را پیدا کنید.</p>
           
           
              <div className="mt-5 flex gap-x-9 text-aquaBlue max-md:text-xs">
              <div className="flex flex-col items-center ">
                <Link href={"/category/7"} className="flex items-center">
                  کتاب‌ها{" "}
                  <ArrowLeft
                    width={24}
                    height={24}
                    className="text-CloudGray"
                  />
                </Link>
                <Link href={"/category/19"} className="mt-2 flex items-center">
                  اسباب‌بازی‌ها{" "}
                  <ArrowLeft
                    width={24}
                    height={24}
                    className="text-CloudGray"
                  />
                </Link>
              </div>
              <div className="flex flex-col items-center">
                <Link className="flex items-center" href={"/category/20"}>
                  لوازم التحریر{" "}
                  <ArrowLeft
                    width={24}
                    height={24}
                    className="text-CloudGray"
                  />
                </Link>
                <Link href={"/category/18"} className="mt-2 flex items-center">
                  خنزل پنزل ها{" "}
                  <ArrowLeft
                    width={24}
                    height={24}
                    className="text-CloudGray"
                  />
                </Link>
              </div>
            </div>
            </div>
            
          )}
        </div>
      </>
    </div>
  );
};

export default Page;
