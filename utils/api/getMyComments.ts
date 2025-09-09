// utils/api/getMyComments.ts
import axios from "axios";
import { getTokenFromCookie } from "../helper/getCooki";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getMyComments(
) {
  try {
    const res = await axios.get(`${API_URL}/profile/comments/me`, {
  
      headers: {
        Authorization: `Bearer ${getTokenFromCookie()}`, 
      }
    });

    return res.data;
  } catch (error: any) {
    console.error("Error fetching comments:", error);
    throw new Error(error.response?.data?.message || "Failed to fetch comments");
  }
}
