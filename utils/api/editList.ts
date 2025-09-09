import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';

interface CollectionData {
  title: string;
  is_private: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const editList = async (
  data: CollectionData,
  id: string
): Promise<{ success: boolean }> => {
  try {
    const response = await axios.put(`${API_URL}/profile/collections/${id}`, data, {
      headers: {
        Authorization: `Bearer ${getTokenFromCookie()}`,
        'Content-Type': 'application/json',
      },
    });
    return { success: true };
  } catch (error) {
    console.error('Error editing collection:', error);
    return { success: false };
  }
};
