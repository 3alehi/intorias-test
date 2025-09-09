'use client';
import { fetchUserData } from "@/utils/api/me";
import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";

interface UserContextType {
  firstName: string | null;
  lastName: string | null;
  name: string | null;
  nationalNumber: string | null;
  email: string | null;
  emailVerifiedAt: string | null;
  mobile: string;
  mobileVerifiedAt: string | null;
  gender: string;
  gender_num: string;
  city: string | null;
  state: string | null;
  walletBalance: number;
  walletBalanceFormatted: string;
  followersCount: number;
  followingCount: number;
  has_password: boolean;
  isLoading: boolean;
  setUserData: (data: ServerUserData) => void;
  refetchUserData: () => void;
}

// Shape of user data returned by the server
interface ServerUserData {
  first_name?: string | null;
  last_name?: string | null;
  name?: string | null;
  national_number?: string | null;
  email?: string | null;
  email_verified_at?: string | null;
  mobile?: string;
  mobile_verified_at?: string | null;
  gender?: string;
  gender_num?: string;
  city?: string | null;
  state?: string | null;
  wallet_balance?: number;
  wallet_balance_formatted?: string;
  followers_count?: number;
  following_count?: number;
  has_password?: boolean;
}

const defaultUserContext: UserContextType = {
  firstName: null,
  lastName: null,
  name: null,
  nationalNumber: null,
  email: null,
  emailVerifiedAt: null,
  mobile: "",
  mobileVerifiedAt: null,
  gender: "",
  gender_num: "0",
  city: null,
  state: null,
  walletBalance: 0,
  has_password: false,
  walletBalanceFormatted: "0 تومان",
  followersCount: 11,
  followingCount: 12,
  isLoading: true,
  setUserData: (_data: ServerUserData) => {},
  refetchUserData: () => {},
};

const UserContext = createContext<UserContextType>(defaultUserContext);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userData, setUserDataState] = useState<UserContextType>(defaultUserContext);

  // Function to transform server data to our context format
  const transformServerData = (serverData: ServerUserData): UserContextType => {
    return {
      firstName: serverData.first_name || null,
      lastName: serverData.last_name || null,
      name: serverData.name || null,
      nationalNumber: serverData.national_number || null,
      email: serverData.email || null,
      emailVerifiedAt: serverData.email_verified_at || null,
      mobile: serverData.mobile || "",
      mobileVerifiedAt: serverData.mobile_verified_at || null,
      gender: serverData.gender || "",
      gender_num: serverData.gender_num || "0",
      city: serverData.city || null,
      state: serverData.state || null,
      walletBalance: serverData.wallet_balance || 0,
      walletBalanceFormatted: serverData.wallet_balance_formatted || "0 تومان",
      followersCount: serverData.followers_count || 0,
      followingCount: serverData.following_count || 0,
      has_password: serverData.has_password || false,
      isLoading: false,
      setUserData: () => {},
      refetchUserData: () => {},
    };
  };

  // Proper setUserData function that can handle login response data
  const setUserData = (data: ServerUserData) => {
    const transformedData = transformServerData(data);
    setUserDataState(transformedData);
  };

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetchUserData();
        const serverData = res?.data;
        if (serverData) {
          const transformedData = transformServerData(serverData);
          setUserDataState(transformedData);
        } else {
          setUserDataState((prev) => ({ ...prev, isLoading: false }));
          console.warn("No data received from server.");
        }
      } catch (error) {
        setUserDataState((prev) => ({ ...prev, isLoading: false }));
        console.error("Error fetching user data:", error);
      }
    };

    getUser();
  }, []); // اینجا فقط once در `mount` اجرا می‌شود

  const refetchUserData = () => {
    setUserDataState(prev => ({ ...prev, isLoading: true }));
    fetchUserData()
      .then((res) => {
        if (res?.data) {
          const transformedData = transformServerData(res.data);
          setUserDataState(transformedData);
        } else {
          console.warn("No data received during refetch.");
          setUserDataState(prev => ({ ...prev, isLoading: false }));
        }
      })
      .catch((error) => {
        console.error("Error refetching user data:", error);
        setUserDataState(prev => ({ ...prev, isLoading: false }));
      });
  };

  return (
    <UserContext.Provider value={{ ...userData, setUserData, refetchUserData }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => {
  return useContext(UserContext);
};
