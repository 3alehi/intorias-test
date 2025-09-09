export interface FilterOption {
    id: string | number;
    title: string;
  }
  
  export interface Filter {
    name: string;
    title: string;
    value: FilterOption[];
    multiple: boolean;
  }
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  export async function getFilterData(categoryId: number): Promise<Filter[]> {
    const res = await fetch(
      `${API_URL}/filters/categories/${categoryId}`,
      {
        next: { revalidate: 3 * 24 * 60 * 60 },
      }
    );
  
    if (!res.ok) {
      throw new Error(`Failed to fetch filters: ${res.status} ${res.statusText}`);
    }
  
    const data = await res.json();
    return data.data;
  }
  