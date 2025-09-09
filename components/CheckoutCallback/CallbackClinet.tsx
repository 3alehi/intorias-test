// components/CallbackContent.tsx
"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Breadcrumb from "@/components/Breadcrumb";
import Surprise from "@/components/icons/Surprise";
import { Button } from "@/components/ui/button";
import { verifyPayment } from "@/utils/api/verify";
import Image from "next/image";
import Link from "next/link";
import LastSeen from "@/components/LastSean";
import { againPay } from "@/utils/api/againPay";
import CallbackContentSkeleton from "../Skeleton/Payment";

export default function CallbackContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("Status");
  const Authority = searchParams.get("Authority");

  const { data, isLoading } = useQuery({
    queryKey: ["verify", status, Authority],
    queryFn: () => verifyPayment(Authority as string, status as string),
    enabled: Boolean(status && Authority),
  });

if (isLoading) return <CallbackContentSkeleton />;

  return (
    <div className="max-md:px-4">
      <Breadcrumb
        items={[
          { label: "سفارشات", href: "profile/order#RECENT" },
          { label: "پرداخت", href: "" },
        ]}
      />
      {status === "NOK" ? (
        <div>
          <div className="mt-20 max-md:mt-6 w-full border border-soft-red rounded-2xl px-4 py-7">
            <div className="flex flex-col items-center">
              <Image
                src="/FailePay.png"
                width={76}
                height={95}
                alt="pay"
                className="max-md:w-[60px] max-md:h-[75px]"
              />
              <p className="text-customRed font-medium">
                متاسفانه پرداخت شما ناموفق بود!
              </p>
              {isLoading ? (
                <div className="mt-6 h-5 w-32 bg-gray-300 rounded animate-pulse" />
              ) : (
                <p className="mt-6 text-customGray font-light">
                  شماره سفارش: {data.data.order_id }
                </p>
              )}
              <div className="pl-14 max-md:pl-0 w-full mt-6">
                <div className="w-full border border-lightGrayBlue bg-lightBlueGray rounded-2xl py-5 px-9 max-md:px-4 flex items-center">
                  <p className="text-customRed ml-3">
                    <Surprise />
                  </p>
                  <p className="text-customRed font-extralight max-md:text-[10px]">
                    این سفارش ثبت نهایی نشده و تا ۵۹ دقیقه دیگر برای شما رزرو
                    شده است. جهت ثبت نهایی سفارش نسبت به پرداخت اقدام نمایید
                  </p>
                </div>
              </div>
              {isLoading ? (
                <div className="mt-6 h-12 w-40 max-md:w-28 rounded bg-gray-300 animate-pulse" />
              ) : (
                <Button
                  className="py-3 px-19 bg-customRed mt-6 max-md:px-8 max-md:text-sm"
                  onClick={() => {
                    againPay(data.data.order_id).then((res) => {
                      location.href = res.data.action;
                    });
                  }}
                >
                  پرداخت دوباره
                </Button>
              )}
            </div>
          </div>
          <div className="w-full border mt-7 border-lightGrayBlue bg-lightBlueGray rounded-2xl py-5 px-9 max-md:px-4 flex items-center">
            <p className="text-customGray ml-3">
              <Surprise />
            </p>
            <p className="text-customGray font-extralight max-md:text-[10px]">
              چنانچه مبلغی از حساب شما کسر شده است، تا ۲۴ ساعت آینده به حساب شما
              باز خواهد گشت.
            </p>
          </div>
        </div>
      ) : (
        <div>
          <div className="mt-20 max-md:mt-6 w-full border border-aquaBlue rounded-2xl px-4 py-7">
            <div className="flex flex-col items-center">
              <Image
                src="/Okpay.png"
                width={76}
                height={95}
                alt="pay"
                className="max-md:w-[60px] max-md:h-[75px]"
              />
              <p className="text-aquaBlue font-medium">
                پرداخت شما با موفقیت انجام شد.
              </p>
              <p className="mt-6 text-customGray font-light">
                شماره سفارش:{data.data.order_id}
              </p>
              <div className="pl-14 max-md:pl-0 w-full mt-6"></div>
              <div>
                <Link href={`/profile/order/info/${data.data.order_id}`}>
                  <Button className="py-3 px-19 bg-light-gray text-customGray border border-CloudGray mt-6 max-md:px-8 max-md:text-sm">
                    پیگیری سفارش
                  </Button>{" "}
                </Link>
                <Link href="/">
                  <Button className="py-3 px-19 bg-aquaBlue mt-6 max-md:px-8 max-md:text-sm">
                    خرید جدید
                  </Button>
                </Link>
              </div>
            </div>
          </div>
          <div className="w-full border mt-7 border-lightGrayBlue bg-lightBlueGray rounded-2xl py-5 px-9 max-md:px-4 flex items-center">
            <p className="text-customGray ml-3">
              <Surprise />
            </p>
            <p className="text-customGray font-extralight max-md:text-[10px]">
              برای پیگیری سفارشات خود می توانید به صفحه{" "}
              <Link className="text-aquaBlue" href="/profile/order#RECENT">
                سفارشات من
              </Link>{" "}
              بروید
            </p>
          </div>
        </div>
      )}
      <div className="mt-36 max-md:mt-14">
        <LastSeen />
      </div>
    </div>
  );
}
