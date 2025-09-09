import { createContext, useContext, useState, Dispatch, SetStateAction } from 'react';
interface SettingsType {
  [key: string]: unknown;
}

interface SettingsContextType {
  settings: SettingsType;
  setSettings: Dispatch<SetStateAction<SettingsType>>;
}

// مقدار اولیه کانتکست را null یا undefined می‌گذاریم
const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

export function SettingsProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings: SettingsType;
}) {
  const [settings, setSettings] = useState<SettingsType>(initialSettings);

  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
