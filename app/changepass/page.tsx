// ForgetPasswordPage.tsx
"use client";
import React, { useState } from "react";
import SmsPass from "@/components/Password/SmsPass";
import ForgetPass from "@/components/Password/ForgetPass";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useSettings } from "../../context/SettingsContext";
import { getLogoSrc } from "@/utils/helper/getLogoSrc";

export default function ForgetPasswordPage() {
  const [step, setStep] = useState<number>(1); 
  const router = useRouter();
  const { settings } = useSettings();


const logoSrc = getLogoSrc(settings)
  return (
    <div>
        <div className="w-full flex justify-center">
          <Link href={"/"}>
            <Image
              className="mt-20 max-md:mt-12 max-md:w-[124px] max-md:h-[43px]"
              alt="header-logo"
              src={logoSrc || ""}
              width={163}
              height={57}
            />
          </Link>
        </div>
    <div className=" flex justify-center items-center w-full">
        
      {step === 1 && <SmsPass setStep={setStep} />}
      {step === 2 && <ForgetPass setStep={() => router.push("/profile/edit?passwordChanged=true#password")} />}
    </div>
    </div>

  );
}
