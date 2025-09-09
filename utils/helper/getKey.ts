// getKey.ts

// تعریف نوع آیتم‌های تنظیمات
interface SettingItem {
  key: string;
  value: any;
  type: number;
}

interface SettingsType {
  data: SettingItem[];
}

// تابع اصلی برای گرفتن آیتم تنظیمات بر اساس key
export default function getKey(
  settings: SettingItem[],
  key: string
): SettingItem | undefined {
  return settings.find((item) => item.key === key);
}
