// sortConfig.ts
export const sortOptions = [
    "جدیدترین",
    "قدیمی ترین",
    "پربازدیدترین",
    "پرفروش‌ترین",
    "بیشترین تخفیف",
    "ارزان‌ترین",
    "گران‌ترین",
    "پیشنهاد خریداران",
  ];
  
  export const sortMap: { [key: string]: string } = {
    جدیدترین: "-id",
    "قدیمی ترین": "id",
    پربازدیدترین: "-views",
    پرفروش‌ترین: "sales_count",
    "بیشترین تخفیف": "-discount",
    ارزان‌ترین: "sale_price",
    گران‌ترین: "-sale_price",
    "پیشنهاد خریداران": "recommended",
  };
  