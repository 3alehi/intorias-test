import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const likeCreator = async (id: string) => {
  try {
    const response = await axios.post(
      `${API_URL}/creator/${id}/like`,
      {}, // body خالی چون فقط toggle می‌کنی
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getTokenFromCookie()}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("خطا در لایک کردن خالق:", error);
    throw error;
  }
};
