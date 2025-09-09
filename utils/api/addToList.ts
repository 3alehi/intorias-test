import { getTokenFromCookie } from "../helper/getCooki";

interface AddProductToListParams {
  listId: string;
  productId: string;
}

export const addProductToList = async ({
  listId,
  productId,
}: AddProductToListParams): Promise<Response> => {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const token = getTokenFromCookie();

  if (!API_URL) {
    throw new Error("API URL is not defined in environment variables.");
  }



  const response = await fetch(`${API_URL}/profile/collections/${listId}/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({product_id:productId})
});

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Request failed: ${response.status} - ${errorText}`);
  }

  return response;
};
