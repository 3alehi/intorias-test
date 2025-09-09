import axios from "axios";
import { getTokenFromCookie } from "@/utils/helper/getCooki";

export const getRankAttributes = async (productId: number) => {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

  try {
    const res = await axios.get(
      `${API_URL}/product/${productId}/rank-attributes`,
      {
        headers: {
          "Authorization": `Bearer ${getTokenFromCookie()}`,
        },
      }
    );
    return res.data.data;
  } catch (error) {
    console.error("❌ خطا در گرفتن rank-attributes:", error);
    throw error;
  }
};
