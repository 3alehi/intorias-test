export async function getCategoryt() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const res = await fetch(`${API_URL}/categories`, {
    cache: 'no-store',
  });

  if (!res.ok) throw new Error('Failed to fetch settings');

  return res.json();
}
