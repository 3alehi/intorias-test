"use client";
import React, { useEffect, useState } from "react";
import Back from "../icons/Back";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../ui/input-otp";
import { Button } from "../ui/button";
import { sendOtpForce } from "@/utils/api/otpforce";
import { VerifyOtp } from "@/utils/api/VerifyOtp";
import { setToken } from "@/utils/helper/setToken";
import { useRouter, useSearchParams } from "next/navigation";
import { useUserContext } from "@/context/UserContext";
import { useAppContext } from "@/context/context";
import { onSyncCart } from "@/utils/api/postDataLocal";
import { useTotalItems } from "@/context/ContextCartShop";

interface SmsProps {
  setStep: React.Dispatch<React.SetStateAction<number>>;
  phoneNumber: string;
}

const Sms: React.FC<SmsProps> = ({ setStep, phoneNumber }) => {
  const [value, setValue] = useState<string>("");
  const [error, setError] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(120);
  const [loading, setLoading] = useState<boolean>(false);

  const Token: string = localStorage.getItem("temporary_token") ?? "";
  const { hasPassword } = useAppContext();
  const { setUserData } = useUserContext();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { refetch } = useTotalItems();
  const shipping = searchParams.get("redirect");

  const handleClick = async () => {
    await onSyncCart();
    refetch();
  };

  const sendOtpForced = () => {
    sendOtpForce(phoneNumber, Token).then((res) => {
      if (res.success) {
        setStep(2);
      }
    });
  };

  const handleOtpVerify = () => {
    if (value.length !== 6) return;
    setLoading(true);
    VerifyOtp(value, Token)
      .then((res) => {
        if (res.success) {
          setError(false);
          setToken(res.data.token);
          setUserData(res.data.user);
          localStorage.removeItem("temporary_token");
          if (shipping === "true") {
            router.push("/shipping");
            handleClick();
          } else {
            handleClick();
            router.back();
          }
        } else {
          setError(true);
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (value.length === 6) {
      handleOtpVerify();
    }
  }, [value]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const handleResend = () => {
    if (timeLeft > 0) return;
    sendOtpForced();
    setValue(""); // پاک کردن کد جدید
    setError(false); // بازگرداندن بوردر به حالت عادی
    setTimeLeft(120);
  };

  return (
    <div className="px-14 max-md:px-4">
      <div className="mt-8 flex items-center justify-between w-full relative max-md:mt-2">
        <span
          className="cursor-pointer hidden md:block absolute right-0"
          onClick={() => (hasPassword ? setStep(1) : setStep(0))}
        >
          <Back />
        </span>
        <p className="text-darkGray md:text-2xl text-base text-center max-md:font-normal w-full">
          کد تایید
        </p>
      </div>

      <p className="mt-9 text-aquaBlue md:text-lg text-sm font-medium max-md:mt-5">
        کد تایید برای شماره {phoneNumber} پیامک شد
      </p>
      <p className="text-base text-darkGray mt-7 max-md:mt-5 md:text-lg font-normal">
        کد تایید را وارد کنید
      </p>

      <div className="w-full flex justify-center mt-2 sm:mt-3 md:mt-4">
        <div className="space-y-2">
          <InputOTP
            dir="ltr"
            maxLength={6}
            value={value}
            autoFocus
            onChange={(val) => {
              // فقط اعداد
              const numericVal = val.replace(/\D/g, "");
              setValue(numericVal);
              if (error) setError(false);
            }}
          >
            <InputOTPGroup autoFocus className="flex gap-2 sm:gap-3 md:gap-4">
              {[5, 4, 3, 2, 1, 0].map((i) => (
                <InputOTPSlot
                  key={i}
                  className={`rounded-xl sm:rounded-xl md:rounded-2xl w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 text-center text-sm sm:text-base md:text-lg
                    ${error ? "border-red-500" : "border-vibrantOrange"}`}
                  index={i}
                  onFocus={() => error && setError(false)}
                  // اجازه پاک و ویرایش
                  onKeyDown={(e) => {
                    if (!/[0-9]|Backspace|Delete|ArrowLeft|ArrowRight/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
      </div>

      {/* نمایش پیام خطا */}
      {error && (
        <div className="w-full flex justify-center mt-4">
          <p className="text-red-500 text-sm max-md:text-xs">
            کد ورود اشتباه است
          </p>
        </div>
      )}

      <div className="flex w-full justify-center mt-8 flex-col items-center">
        <p className="text-darkGray text-lg max-md:text-sm">
          {!minutes && !seconds ? (
            <span className="cursor-pointer text-aquaBlue" onClick={handleResend}>
              دریافت مجدد
            </span>
          ) : (
            <>
              {minutes < 10 ? `0${minutes}` : minutes}:
              {seconds < 10 ? `0${seconds}` : seconds}
              <span className="ml-2">مانده تا دریافت مجدد کد</span>
            </>
          )}
        </p>

        <Button
          onClick={handleOtpVerify}
          disabled={value.length !== 6 || loading}
          className="bg-aquaBlue w-full max-md:h-[44px] h-[48px] hover:bg-teal-500 mb-12 px-[135px] py-3 max-md:mt-7 max-md:w-full mt-16 rounded-md transition-all duration-300 transform hover:scale-105 active:scale-95"
        >
          {loading ? (
            <div className="flex justify-center items-center space-x-2">
              <div className="animate-spin border-t-2 border-b-2 border-white border-solid w-6 h-6 rounded-full"></div>
              <span>در حال بارگذاری...</span>
            </div>
          ) : (
            "ورود"
          )}
        </Button>
      </div>
    </div>
  );
};

export default Sms;
