import axios from 'axios';
import { getTokenFromCookie } from '../helper/getCooki';


const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function deleteProductFromCollection(collectionId:string , productId : string) {
  try {
    const response = await axios.delete(
      `${API_URL}/profile/collections/${collectionId}/products/${productId}`,
      {
        headers: {
          Authorization: `Bearer ${getTokenFromCookie()}`,
        },
      }
    );
    return response.data
  } catch (error: any) {
    console.error('Delete failed:', error.response?.data || error.message);
  }
}

