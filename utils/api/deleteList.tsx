import axios from "axios";
import { getTokenFromCookie } from "../helper/getCooki";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const deleteList = async (id: number): Promise<{ success: boolean }> => {
  try {

    const response = await axios.delete(`${API_URL}/profile/collections/${id}`, {
      headers: {
        Authorization: `Bearer ${getTokenFromCookie()}`,
        "Content-Type": "application/json",
      },
    });

    return { success: response.status === 200 };
  } catch (error) {
    console.error("Error deleting collection:", error);
    return { success: false };
  }
};
