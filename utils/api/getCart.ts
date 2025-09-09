import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';
import { deleteCookie } from 'cookies-next/client';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getCart = async () => {
  const token = getTokenFromCookie();
  if (!token) {
    return { data: { items: [], total_items: 0 } };
  }

  try {
    const response = await axios.get(`${API_URL}/cart`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.data.data?.message === "این درخواست نیاز به ورود به سایت دارد.") {
      deleteCookie('token');
      window.location.href = '/login';
      return { data: { items: [], total_items: 0 } };
    } else {
      return response.data;
    }
    
  } catch (error: any) {
    console.error('Error fetching cart:', error);
    const errorMessage = error.response?.data?.message || 'Error fetching cart';
    
    if (error.response?.status === 401) {
      deleteCookie('token');
      window.location.href = '/login';
      return { data: { items: [], total_items: 0 } };
    }
    
    throw new Error(errorMessage);
  }
};
