type SettingItem = {
  key: string;
  value?: any; 
};

type Settings = {
  data?: SettingItem[];
};

export const getLogoSrc = (settings: Settings): string | undefined => {
  const headerLogo = settings?.data?.find((item) => item.key === "header_logo");
  return headerLogo?.value?.main_link;
};

export const getMenuItems = (settings: Settings): { text: string; link: string }[] => {
  
  const headerMenu = settings?.data?.find((item) => item.key === "header_menu");
  if (!headerMenu || !Array.isArray(headerMenu.value)) return [];

  return headerMenu.value.map((menuItem: any) => ({
    text: menuItem.text,
    link: menuItem.link,
    icon:menuItem.icon,
    children:menuItem.children
  }));
};
