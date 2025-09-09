import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';

interface CollectionData {
  title: string;
  is_private: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const createCollection = async (
  data: CollectionData
): Promise<void> => {
  try {
    const response = await axios.post(`${API_URL}/profile/collections`, data, {
      headers: {
        Authorization: `Bearer ${getTokenFromCookie()}`,
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Error creating collection:', error);
  }
};
