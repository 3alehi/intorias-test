const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getListPublisher = async () => {
  const res = await fetch(`${API_URL}/creators?page=1&per_page=100`, {
    headers: {
      'Content-Type': 'application/json',
    },
    next: { revalidate: 60000 }
  });
  return res.json();
};
