type SettingItem = {
  key: string;
  value: any;
  type: number;
};

export default function getAvailableSocials(data: SettingItem[]): SettingItem[] {
  const socialKeys = [
    "telegram",
    "instagram",
    "twitter",
    "linkedin",
    "aparat",
    "eitaa"
  ];

  return data.filter(
    (item) =>
      socialKeys.includes(item.key.toLowerCase()) &&
      item.value !== null &&
      item.value !== undefined &&
      item.value !== ""
  );
}
