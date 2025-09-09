import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const addToCart = async (id: number, quantity: number) => {
  const token = getTokenFromCookie();
  if (!token) {
    throw new Error('Authentication required');
  }

  if (!id || quantity <= 0) {
    throw new Error('Invalid parameters');
  }

  try {
    const response = await axios.post(
      `${API_URL}/cart/add`, 
      {
        id,
        quantity,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (err: any) {
    console.error('Error adding to cart:', err);
    const errorMessage = err.response?.data?.message || 'Failed to add item to cart';
    throw new Error(errorMessage);
  }
};
