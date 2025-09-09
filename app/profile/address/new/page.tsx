"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import Back from "@/components/icons/Back";
import { useRouter } from "next/navigation";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendAddressData } from "@/utils/api/createAddress";
import City from "@/components/Profile/ChooseCity";
import ComboboxDemo from "@/components/Profile/ChooseState";
import { useUserContext } from "@/context/UserContext";
import { useQueryClient } from "@tanstack/react-query";
import { toEnglishDigits } from "@/utils/helper/normalizeDigits";

interface Errors {
  address: string;
  phone: string;
  postalCode: string;
}

const Page: React.FC = () => {
  const [ostan, setOstan] = useState("");
  const [city, setCity] = useState("");
  const [ostanid, setOstanid] = useState("");
  const [cityid, setCityid] = useState("");
  const [gender, setGender] = useState<string>("1");
  const [address, setAddress] = useState<string>("");
  const [plate, setPlate] = useState<string>("");
  const [unit, setUnit] = useState<string>("");
  const [receiverName, setReceiverName] = useState<string>("");
  const [receiverLastName, setReceiverLastName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [postalCode, setPostalCode] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const { mobile, lastName, firstName  } = useUserContext();
  const queryClient = useQueryClient();
  const rout = useRouter();

  const [errors, setErrors] = useState<Errors>({
    address: "",
    phone: "",
    postalCode: "",
  });

  const validatePhone = (phone: string) => /^09\d{9}$/.test(phone);
  const validatePostalCode = (postalCode: string) => postalCode.length === 10 && !isNaN(Number(postalCode));
  const validateAddress = (address: string) => address.length >= 10;

  // When province changes, also clear city and city id to avoid stale values
  const handleSetOstan = (value: string) => {
    setOstan(value);
    setCity("");
    setCityid("");
  };
  const handleSetOstanId = (id: string) => {
    setOstanid(id);
    setCity("");
    setCityid("");
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    field: string
  ) => {
    const raw = e.target.value;
    const normalized = toEnglishDigits(raw);
    const value =
      field === "phone" || field === "postalCode"
        ? normalized.replace(/\D/g, "")
        : normalized;
    switch (field) {
      case "address":
        setAddress(value);
        setErrors(prev => ({
          ...prev,
          address: validateAddress(value) ? "" : "آدرس باید حداقل 10 کاراکتر باشد."
        }));
        break;
      case "phone":
        setPhone(value);
        setErrors(prev => ({
          ...prev,
          phone: validatePhone(value) ? "" : "لطفاً یک شماره موبایل معتبر وارد کنید."
        }));
        break;
      case "postalCode":
        setPostalCode(value);
        setErrors(prev => ({
          ...prev,
          postalCode: validatePostalCode(value) ? "" : "کدپستی باید 10 رقم باشد."
        }));
        break;
    }
  };

  const isFormValid =
    ostanid && cityid && address && plate && unit && postalCode &&
    !errors.address && !errors.postalCode &&
    ((gender === "1" && (mobile || phone) && (firstName || receiverName) && (lastName || receiverLastName)) ||
     (gender === "2" && receiverName && receiverLastName && phone));

  const handleSubmit = async () => {
    setLoading(true);
    const addressData = {
      first_name: gender === "1" ? (firstName || receiverName) : receiverName,
      last_name: gender === "1" ? (lastName || receiverLastName) : receiverLastName,
      address,
      state_id: ostanid,
      city_id: cityid,
      postal_code: postalCode,
      mobile: gender === "1" ? (mobile || phone) : phone,
      phone,
      for_me: gender === "1",
    };

    try {
      const res = await sendAddressData(addressData);
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["Address"] });
        queryClient.invalidateQueries({ queryKey: ["getAddress"] });
        rout.back();
      } else {
        // اگر سرور خطای فیلد داد، آن را در state ارورها ذخیره کن
        if (res.data.message.includes("postal code")) {
          setErrors(prev => ({ ...prev, postalCode: "کد پستی معتبر نمی باشد" }));
        } else if (res.data.message.includes("address")) {
          setErrors(prev => ({ ...prev, address: "آدرس معتبر نمی باشد" }));
        } else if (res.data.message.includes("phone")) {
          setErrors(prev => ({ ...prev, phone: "شماره موبایل معتبر نمی باشد" }));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-md:px-4">
      <div className="flex relative max-md:px-4">
        <div className="max-md:flex max-md:items-end">
          <i
            className="cursor-pointer max-md:mt-4 text-customGray"
            onClick={() => rout.back()}
          >
            <Back />
          </i>
          <span className="max-md:block hidden text-customGray mr-4 text-base md:text-lg">ثبت آدرس</span>
        </div>
        <div className="relative max-md:hidden">
          <p className="px-5 cursor-pointer mb-2 text-turquoise text-lg">ثبت آدرس جدید</p>
          <motion.div
            layoutId="underline"
            className="absolute rounded-2xl bottom-0 left-0 w-full mt-2"
            style={{ height: "3px", backgroundColor: "#36BABB" }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        </div>
      </div>

      <div className="border text-customGray rounded-2xl max-md:border-none border-lightGrayBlue2 max-md:py-0 py-6 px-4 w-full flex justify-center">
        <div className="mt-9 w-full lg:w-1/2">
          {/* استان و شهر */}
          <div className="flex gap-x-4 max-md:flex-col">
            <div className="flex-1">
              <p className="text-sm md:text-base">استان</p>
              <div className="mt-2 md:mt-0">
              <ComboboxDemo value={ostan} setValue={handleSetOstan} setid={handleSetOstanId} />

              </div>
            </div>
            <div className="flex-1 max-md:mt-3">
              <p className="text-sm md:text-base">شهر</p>
          <div className="mt-2 md:mt-0">
          {ostanid ? (
                <City key={ostanid} value={city} setValue={setCity} setid={setCityid} id={ostanid} />
              ) : (
                <Input className="placeholder:text-sm" disabled placeholder="ابتدا استان را انتخاب کنید" />
              )}
          </div>
            </div>
          </div>

          {/* آدرس */}
          <div className="md:mt-9 mt-3">
            <p className="text-sm md:text-base">آدرس</p>
            <Textarea
              value={address}
              onChange={(e) => handleChange(e, "address")}
              placeholder="آدرس کامل"
              className="resize-none mt-2 border border-lightGrayBlue2 rounded-md py-3 px-4 outline-none text-sm md:text-base"
            />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
          </div>

          {/* پلاک و واحد */}
          <div className="grid grid-cols-2 max-md:grid-cols-1 gap-x-[10px] gap-y-4 md:mt-6 mt-3">
  {/* پلاک */}
  <div className="flex flex-col gap-2">
    <p className="text-sm md:text-base">پلاک</p>
    <Input
      value={plate}
      onChange={(e) => {
        const onlyDigits = toEnglishDigits(e.target.value).replace(/\D/g, "");
        setPlate(onlyDigits);
      }}
      inputMode="numeric"
      pattern="[0-9]*"
      placeholder="نوشتن پلاک"
      className="text-sm md:text-base"
    />
  </div>

  {/* شماره واحد */}
  <div className="flex flex-col gap-2 md:mt-0 ">
    <p className="text-sm md:text-base">شماره واحد</p>
    <Input
      value={unit}
      onChange={(e) => {
        const onlyDigits = toEnglishDigits(e.target.value).replace(/\D/g, "");
        setUnit(onlyDigits);
      }}
      inputMode="numeric"
      pattern="[0-9]*"
      placeholder="نوشتن شماره واحد"
      className="text-sm md:text-base"
    />
  </div>
</div>


          {/* کدپستی */}
          <div className="grid grid-cols-1 grid-rows-2 max-md:flex flex-col gap-x-5 md:mt-6 mt-3">
            <p className="text-sm md:text-base">کدپستی</p>
            <Input
              value={postalCode}
              onChange={(e) => handleChange(e, "postalCode")}
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="نوشتن کدپستی"
              maxLength={10}
              className="text-sm md:text-base"
            />
            {errors.postalCode && <p className="text-red-500 text-xs mt-1 md:mt-0 md:">{errors.postalCode}</p>}
          </div>

          {/* تحویل گیرنده */}
          <div className="mt-6">
            <p className="text-sm md:text-base">تحویل گیرنده</p>
            <div className="mt-4">
              <div className="grid px-2 grid-cols-2 justify-evenly border rounded-md py-2">
                <p
                  className={`cursor-pointer flex justify-center items-center text-center py-2 rounded-xl transition-all duration-300 ${
                    gender === "1"
                      ? "bg-customBlue text-aquaBlue border border-aquaBlue scale-105"
                      : "bg-white text-customGray scale-95"
                  }`}
                  onClick={() => setGender("1")}
                >
                  خودم
                </p>
                <p
                  className={`cursor-pointer flex justify-center items-center text-center py-2 rounded-xl transition-all duration-300 ${
                    gender === "2"
                      ? "bg-customBlue text-aquaBlue border border-aquaBlue scale-105"
                      : "bg-white text-customGray scale-95"
                  }`}
                  onClick={() => setGender("2")}
                >
                  دیگری
                </p>
              </div>
            </div>
          </div>

          {/* نام و نام خانوادگی */}
          {(gender === "2" || (gender === "1" && (!firstName || !lastName))) && (
            <div className="grid grid-cols-2 max-md:grid-cols-1 grid-rows-2 mt-6 gap-x-5 gap-y-3">
              <p className="text-sm md:text-base">نام</p>
              <p className="text-sm md:text-base">نام خانوادگی</p>
              <Input
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                placeholder="نوشتن نام"
                className="text-sm md:text-base"
              />
              <Input
                value={receiverLastName}
                onChange={(e) => setReceiverLastName(e.target.value)}
                placeholder="نوشتن نام خانوادگی"
                className="text-sm md:text-base"
              />
            </div>
          )}

          {/* تلفن همراه */}
          {(gender === "2" || (gender === "1" && !mobile)) && (
            <div className="grid grid-cols-1 grid-rows-2 mt-6 gap-x-5">
              <p className="text-sm md:text-base">تلفن همراه تحویل گیرنده</p>
              <Input
                value={phone}
                onChange={(e) => handleChange(e, "phone")}
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={11}
                placeholder="نوشتن تلفن همراه تحویل گیرنده"
                className="text-sm md:text-base"
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
          )}

          <div className="flex justify-end mt-6">
            <Button
              className="bg-aquaBlue hover:bg-teal-500 w-full md:w-[70%] rounded-md transition-all duration-300 transform hover:scale-105 active:scale-95"
              disabled={!isFormValid || loading}
              onClick={handleSubmit}
            >
              {loading ? (
                <div className="flex justify-center items-center space-x-2">
                  <div className="animate-spin border-t-2 border-b-2 border-white border-solid w-6 h-6 rounded-full"></div>
                  <span>در حال بارگذاری...</span>
                </div>
              ) : (
                "ثبت آدرس"
              )}
            </Button>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Page;
