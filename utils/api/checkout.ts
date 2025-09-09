import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';
import toast from 'react-hot-toast';

export async function createCheckoutSession() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const token = getTokenFromCookie();
  
  if (!token) {
    throw new Error('Authentication required');
  }

  try {
    const response = await axios.post(`${API_URL}/checkout`, {}, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.data.success) {
      return response.data;
    } else {
      const errorMessage = response.data.message || 'Error creating checkout session';
      console.error('Error creating checkout session:', errorMessage);
      throw new Error(errorMessage);
    }
  } catch (error: unknown) {
    console.error('Checkout error:', error);
    
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.data?.message || error.response?.data?.message || 'Error creating checkout session';
      throw new Error(errorMessage);
    } else {
      throw new Error('Unknown error occurred during checkout');
    }
  }
}


