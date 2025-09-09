import axios from "axios";
import { getTokenFromCookie } from "../helper/getCooki";
import { deleteCookie } from "cookies-next/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getShipping = async () => {
  const token = getTokenFromCookie();
  if (!token) {
    throw new Error("Authentication required");
  }

  try {
    const response = await axios.get(`${API_URL}/shipping`, {
      headers: {
        "Content-Type": "application/json",
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (response.data.data?.message === "این درخواست نیاز به ورود به سایت دارد.") {
      deleteCookie('token');
      window.location.href = '/login';
      throw new Error("Authentication required");
    } else {
      return response.data;
    }
  } catch (error: any) {
    console.error("Error fetching shipping data", error);
    
    if (error.response?.status === 401) {
      deleteCookie('token');
      window.location.href = '/login';
      throw new Error("Authentication required");
    }
    
    const errorMessage = error.response?.data?.message || error.message || "Error fetching shipping data";
    throw new Error(errorMessage); 
  }
};

