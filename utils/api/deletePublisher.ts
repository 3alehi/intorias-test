import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const deletePublisher = async (id: string)=> {
  try {
    const response = await axios.delete(`${API_URL}/producer/${id}/like`, {
      headers: {
        Authorization: `Bearer ${getTokenFromCookie()}`
      }
    });

    return response.data;
  } catch (error) {
    console.error('خطا در دریافت وضعیت لایک:', error);
    throw error;
  }
};