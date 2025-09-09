import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';

const API_URL = process.env.NEXT_PUBLIC_API_URL;



export const getLikeStatusProducer = async (id: string)=> {
  try {
    const response = await axios.get(`${API_URL}/producer/${id}/like/status`, {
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