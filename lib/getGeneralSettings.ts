// lib/getGeneralSettings.ts
export async function getGeneralSettings() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  try {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not defined");
    }

    const res = await fetch(`${API_URL}/settings/general`, {
      // Enable ISR to avoid dynamic-server errors during static generation
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch settings: ${res.statusText}`);
    }

    return await res.json();
  } catch (error) {
    console.error("Error fetching general settings:", error);
    return null; // یا یک شیء پیش‌فرض مثل { settings: {} }
  }
}