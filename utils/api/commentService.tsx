import axios from "axios";
import { getTokenFromCookie } from "@/utils/helper/getCooki";

interface CommentPayload {
  i_suggest: string;
  is_anonymous: number;
  body: string;
  features: { rank_attribute_id: number; score: number }[];
  advantages: { title: string }[];
  disadvantages: { title: string }[];
}

export const sendComment = async (productId: number, payload: CommentPayload) => {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

  try {
    const res = await axios.post(
      `${API_URL}/product/${productId}/comments`,
      payload,
      {
        headers: {
          "Authorization": `Bearer ${getTokenFromCookie()}`,
          "Content-Type": "application/json",
        },
      }
    );
    return res.data;
  } catch (error) {
    console.error("❌ خطا در ارسال کامنت:", error);
    throw error;
  }
};
