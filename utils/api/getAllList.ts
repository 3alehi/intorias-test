import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';

async function getAllList(product_id?: string) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  try {
    const token = getTokenFromCookie();

    // ساختن URL با شرط
    const url = product_id
      ? `${API_URL}/profile/collections?product_id=${product_id}`
      : `${API_URL}/profile/collections`;

    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data.data;
  } catch (error) {
    console.error('خطا در دریافت کالکشن‌ها:', error);
    throw error;
  }
}

export default getAllList;
