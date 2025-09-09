import axios from "axios";

export const getProductComments = async (id: number) => {
    const baseURL =process.env.NEXT_PUBLIC_API_URL; 

  try {
    const response = await axios.get(`${baseURL}/product/${id}/comments`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Axios error:", error.response?.data || error.message);
    } else {
      console.error("Unexpected error:", error);
    }
    throw error;
  }
};