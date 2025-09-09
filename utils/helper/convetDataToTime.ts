import { format, differenceInCalendarDays, differenceInWeeks, differenceInMonths } from "date-fns-jalali";

export function convertToJalali(inputDatetime: string): string {
  const date = new Date(inputDatetime);

  // تبدیل تاریخ به زمان محلی تهران
  const localDate = new Date(date.toLocaleString("en-US", { timeZone: "Asia/Tehran" }));
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tehran" }));

  const diffDays = differenceInCalendarDays(now, localDate);
  const diffWeeks = differenceInWeeks(now, localDate);
  const diffMonths = differenceInMonths(now, localDate);

  if (diffDays === 0) {
    return "امروز";
  }
  if (diffDays === 1) {
    return "دیروز";
  }
  if (diffWeeks === 1) {
    return "هفته پیش";
  }
  if (diffMonths === 1) {
    return "یک ماه پیش";
  }

  // اگر فاصله بیشتر بود، تاریخ کامل شمسی با ساعت و دقیقه را نمایش بده
  const jalaliDate = format(localDate, "yyyy/MM/dd");
  const jalaliMonths = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
  ];

  const [jYear, jMonth, jDay] = jalaliDate.split("/").map(Number);
  const hours = localDate.getHours();
  const minutes = localDate.getMinutes();

  return `${jDay} ${jalaliMonths[jMonth - 1]} ${jYear} - ${hours}:${minutes < 10 ? "0" + minutes : minutes}`;
}
