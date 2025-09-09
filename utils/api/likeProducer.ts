import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';

type Like = {
  producerId: string;
};

export async function likeProducer({ producerId }: Like) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  try {
    const response = await axios.post(
      `${API_URL}/producer/${producerId}/like`
      ,
      {
          headers: {
        "Content-Type": "application/json",
        'Authorization': `Bearer ${getTokenFromCookie()}`,
      },
      }
    );
    return response.data

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Axios error:', error.response?.data || error.message);
    } else {
      console.error('Unexpected error:', error);
    }
  }
}
