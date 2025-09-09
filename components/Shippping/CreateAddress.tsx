"use client";
import React, { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendAddressData } from "@/utils/api/createAddress";
import toast from "react-hot-toast";
import City from "@/components/Profile/ChooseCity";
import ComboboxDemo from "@/components/Profile/ChooseState";
import { useUserContext } from "@/context/UserContext";
import Back from "../icons/Back";
import { useQueryClient } from "@tanstack/react-query";
import { fetchCartAddress } from "@/utils/api/cartAddress";
import { toEnglishDigits } from "@/utils/helper/normalizeDigits";

interface Pops {
  refectShipping: () => void;
  setShowCreateAddress: (show: boolean) => void;
  refetch: () => void;
  setShowPopup: (show: boolean) => void;
  shippingId: number;
  onAddressCreationStart?: () => void;
  onAddressCreationEnd?: () => void;
  Prev?: boolean;
}

interface Errors {
  address: string;
  phone: string;
  postalCode: string;
  receiverName: string;
  receiverLastName: string;
}

const CreateAddress: React.FC<Pops> = ({
  refectShipping,
  refetch,
  setShowCreateAddress,
  setShowPopup,
  shippingId,
  onAddressCreationStart,
  onAddressCreationEnd,
  Prev,
}) => {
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

  const { mobile, lastName, firstName } = useUserContext();
  const queryClient = useQueryClient();

  const [errors, setErrors] = useState<Errors>({
    address: "",
    phone: "",
    postalCode: "",
    receiverName: "",
    receiverLastName: "",
  });

  const validatePhone = (phone: string) => /^09\d{9}$/.test(phone);
  const validatePostalCode = (postalCode: string) =>
    postalCode.length === 10 && !isNaN(Number(postalCode));
  const validateAddress = (address: string) => address.length >= 10;
  const validateName = (name: string) => name.trim().length > 0;

  // Reset city when province changes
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
        setErrors((prev) => ({
          ...prev,
          address: validateAddress(value)
            ? ""
            : "آدرس باید حداقل 10 کاراکتر باشد.",
        }));
        break;
      case "phone":
        setPhone(value);
        setErrors((prev) => ({
          ...prev,
          phone: validatePhone(value)
            ? ""
            : "لطفاً یک شماره موبایل معتبر وارد کنید.",
        }));
        break;
      case "postalCode":
        setPostalCode(value);
        setErrors((prev) => ({
          ...prev,
          postalCode: validatePostalCode(value)
            ? ""
            : "کدپستی باید 10 رقم باشد.",
        }));
        break;
      case "receiverName":
        setReceiverName(value);
        setErrors((prev) => ({
          ...prev,
          receiverName: validateName(value) ? "" : "وارد کردن نام اجباری است.",
        }));
        break;
      case "receiverLastName":
        setReceiverLastName(value);
        setErrors((prev) => ({
          ...prev,
          receiverLastName: validateName(value)
            ? ""
            : "وارد کردن نام خانوادگی اجباری است.",
        }));
        break;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    onAddressCreationStart?.();

    const addressData = {
      first_name: gender === "1" ? firstName || receiverName : receiverName,
      last_name:
        gender === "1" ? lastName || receiverLastName : receiverLastName,
      address,
      state_id: ostanid,
      city_id: cityid,
      postal_code: postalCode,
      mobile: gender === "1" ? mobile || phone : phone,
      phone,
      for_me: gender === "1",
    };

    try {
      const res = await sendAddressData(addressData);
      if (!res.success) {
        if (res.data.message === "تکمیل گزینه postal code الزامی است") {
          toast.error("تکمیل گزینه کد پستی اجباری می باشد");
        } else if (res.data.message === "postal code معتبر نمی باشد.") {
          toast.error("کد پستی معتبر نمی باشد");
        } else {
          toast.error(res.data.message);
        }
      } else {
        try {
          // ابتدا آدرس رو به عنوان دیفالت set می‌کنیم
          const cartRes = await fetchCartAddress(res.data.id, shippingId);

          if (cartRes.success) {
            // فوری کش‌های مرتبط رو invalidate می‌کنیم
            await Promise.all([
              queryClient.invalidateQueries({ queryKey: ["cart"] }),
              queryClient.invalidateQueries({ queryKey: ["shipping"] }),
              queryClient.invalidateQueries({ queryKey: ["getAddress"] }),
            ]);

            setShowCreateAddress(false);
          } else {
            toast.error("آدرس ثبت شد اما در انتخاب آن خطا رخ داد");
            // حداقل کش آدرس‌ها رو invalidate می‌کنیم
            queryClient.invalidateQueries({ queryKey: ["getAddress"] });
          }
        } catch (error) {
          console.error("Error setting default address:", error);
          toast.error("آدرس ثبت شد اما در انتخاب آن خطا رخ داد");
          // حداقل کش آدرس‌ها رو invalidate می‌کنیم
          queryClient.invalidateQueries({ queryKey: ["getAddress"] });
        }
      }
    } catch (error: unknown) {
      console.error("Error submitting address data:", error);
    } finally {
      setLoading(false);
      onAddressCreationEnd?.();
    }
  };

  const isFormValid =
    ostanid &&
    cityid &&
    address &&
    plate &&
    unit &&
    postalCode &&
    !errors.address &&
    !errors.postalCode &&
    ((gender === "1" &&
      ((firstName && lastName) || (receiverName && receiverLastName))) ||
      (gender === "2" &&
        receiverName &&
        receiverLastName &&
        !errors.receiverName &&
        !errors.receiverLastName)) &&
    (gender === "2" ? phone && !errors.phone : true);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 max-md:px-4">
      <div className="bg-white p-7 shadow-lg w-[468px] max-h-[80vh] overflow-y-auto rounded-lg">
        <p
          className="flex items-center cursor-pointer"
          onClick={() => {
            if (!Prev) {
              setShowCreateAddress(false);
              setShowPopup(true);
            } else {
              setShowCreateAddress(false);
            }
          }}
        >
          <span className="border py-2 px-2 rounded-2xl border-lightGrayBlue w-fit">
            <Back />
          </span>
          <span className="mr-3 text-customGray text-xl">ثبت آدرس</span>
        </p>

        <div className="text-customGray rounded-2xl max-md:border-none max-md:py-0 py-6 w-full flex justify-center mt-9">
          <div className="max-md:w-full">
            <div className="flex gap-x-4 max-md:flex-col">
              <div className="w-full">
                <p className="mb-2 md:mb-0">استان</p>
                <ComboboxDemo
                  value={ostan}
                  setValue={handleSetOstan}
                  setid={handleSetOstanId}
                />
              </div>
              <div className="mt-3 md:mt-0 w-full">
                <p className="visible mb-2 md:mb-0">شهر</p>
                {ostanid ? (
                  <City
                    key={ostanid}
                    value={city}
                    setValue={setCity}
                    setid={setCityid}
                    id={ostanid}
                  />
                ) : (
                  <Input
                    disabled
                    className="placeholder:text-sm"
                    placeholder="ابتدا استان را انتخاب کنید"
                  />
                )}
              </div>
            </div>

            <div className=" mt-3  md:mt-9">
              <p className="mb-2 md:mb-0">آدرس</p>
              <Textarea
                value={address}
                onChange={(e) => handleChange(e, "address")}
                placeholder="آدرس کامل"
                className="resize-none mt-0 border border-lightGrayBlue2 rounded-md py-3 px-4 outline-none"
              />
              {errors.address && (
                <p className="text-red-500 text-xs">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-2  mt-3 md:mt-6 md:gap-x-5 gap-3 md:gap-y-4">
              {/* پلاک */}
              <div className="flex flex-col gap-2">
                <p className="text-sm md:text-base">پلاک</p>
                <Input
                  value={plate}
                  onChange={(e) => {
                    const onlyDigits = toEnglishDigits(e.target.value).replace(
                      /\D/g,
                      ""
                    );
                    setPlate(onlyDigits);
                  }}
                  inputMode="numeric"
                  placeholder="نوشتن پلاک"
                  className="text-sm md:text-base"
                />
              </div>

              {/* شماره واحد */}
              <div className="flex flex-col gap-2">
                <p className="text-sm md:text-base">شماره واحد</p>
                <Input
                  value={unit}
                  onChange={(e) => {
                    const onlyDigits = toEnglishDigits(e.target.value).replace(
                      /\D/g,
                      ""
                    );
                    setUnit(onlyDigits);
                  }}
                  inputMode="numeric"
                  placeholder="نوشتن شماره واحد"
                  className="text-sm md:text-base"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 grid-rows-2  md:mt-6 md:gap-x-5">
              <p className="flex justify-end flex-col">کدپستی</p>
              <Input
                className="placeholder:text-base mt-3 md:mt-0"
                value={postalCode}
                onChange={(e) => handleChange(e, "postalCode")}
                inputMode="numeric"
                maxLength={10}
                placeholder="نوشتن کدپستی"
              />
              {errors.postalCode && (
                <p className="text-red-500 text-xs">{errors.postalCode}</p>
              )}
            </div>

             <div className=" mt-3 md:mt-6">
              <p>تحویل گیرنده</p>
              <div className="mt-0">
                <div className="grid px-2 grid-cols-2 justify-evenly border rounded-md py-2">
                  <p
                    className={`cursor-pointer flex justify-center items-center py-2 rounded-xl transition-all duration-300 ${
                      gender === "1"
                        ? "bg-customBlue text-aquaBlue border border-aquaBlue scale-105"
                        : "bg-white text-customGray scale-95"
                    }`}
                    onClick={() => setGender("1")}
                  >
                    <span className="mr-2">خودم</span>
                  </p>
                  <p
                    className={`cursor-pointer flex justify-center items-center py-2 rounded-xl transition-all duration-300 mx-2 ${
                      gender === "2"
                        ? "bg-customBlue text-aquaBlue border border-aquaBlue scale-105"
                        : "bg-white text-customGray scale-95"
                    }`}
                    onClick={() => setGender("2")}
                  >
                    <span className="mr-2">دیگری</span>
                  </p>
                </div>
              </div>
            </div>

            {/* نام و نام خانوادگی */}
            {(gender === "2" ||
              (gender === "1" && (!firstName || !lastName))) && (
              <div className="grid grid-cols-2 grid-rows-2 md:mt-6 gap-x-5">
                <p className="flex justify-end flex-col">نام</p>
                <p className="flex justify-end flex-col">نام خانوادگی</p>
                <Input
                  value={receiverName}
                  onChange={(e) => handleChange(e, "receiverName")}
                  placeholder="نوشتن نام"
                  className="text-sm md:text-base placeholder:text-sm"
                />
                {errors.receiverName && (
                  <p className="text-red-500 text-xs">{errors.receiverName}</p>
                )}

                <Input
                  value={receiverLastName}
                  onChange={(e) => handleChange(e, "receiverLastName")}
                  placeholder="نوشتن نام خانوادگی"
                  className="text-sm md:text-base placeholder:text-sm"
                />
                {errors.receiverLastName && (
                  <p className="text-red-500 text-xs">
                    {errors.receiverLastName}
                  </p>
                )}
              </div>
            )}

            {/* شماره تلفن */}
            {gender === "2" && (
              <div className="grid grid-cols-1 grid-rows-2 md:mt-6 gap-x-5">
                <p className="flex justify-end flex-col">
                  تلفن همراه تحویل گیرنده
                </p>
                <Input
                  value={phone}
                  onChange={(e) => handleChange(e, "phone")}
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={11}
                  dir="rtl"
                  placeholder="نوشتن تلفن همراه تحویل گیرنده"
                  className="text-sm md:text-base placeholder:text-sm"
                />
                {errors.phone && (
                  <p className="text-red-500 text-xs">{errors.phone}</p>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <Button
                className="bg-aquaBlue hover:bg-teal-500 w-[70%] mt-6 rounded-md transition-all duration-300 transform hover:scale-105 active:scale-95"
                disabled={!isFormValid || loading}
                onClick={handleSubmit}
              >
                {loading ? (
                  <div className="flex justify-center items-center space-x-2">
                    <div className="animate-spin border-t-2 border-b-2 border-white w-6 h-6 rounded-full"></div>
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
    </div>
  );
};

export default CreateAddress;
