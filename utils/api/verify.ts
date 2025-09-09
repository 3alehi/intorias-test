import axios from "axios";
import { getTokenFromCookie } from "../helper/getCooki";

interface VerifyData {
  Authority: string;
  Status: string;
}


export const verifyPayment = async (
  Authority: string,
  Status: string
) => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;


  const url = `${API_URL}/checkout/verify`;

  const data: VerifyData = {
    Authority,
    Status,
  };

  try {
    const token = getTokenFromCookie();

    const response = await axios.post(url, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("❌ Axios error:", error.response?.data || error.message);
      return error.response?.data
    } else {
      console.error("❌ Unexpected error:", error);
    }

    return null;
  }
};
