export interface MenuItem {
  id: number;
  name: string;
  name_en: string;
  name_zh: string;
  price: number;
  price_with_tax: number;
  calorie: number;
  salt: number;
  category: string;
  category_en: string;
  category_zh: string;
  genre: string;
  is_alcohol: boolean;
  icon: string;
  pre_id: string;
  is_east: boolean;
  is_west: boolean;
}

interface MenuResponse {
  menus: MenuItem[];
}

let menuCache: MenuItem[] | null = null;
// Data source: saizeriya-menus by ryohidaka (MIT License)
// https://github.com/ryohidaka/saizeriya-menus
const DATA_URL = 'https://raw.githubusercontent.com/ryohidaka/saizeriya-menus/refs/heads/main/saizeriya.json';

export async function fetchMenuData(): Promise<MenuItem[]> {
  if (menuCache) {
    return menuCache;
  }

  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch menu data: ${response.statusText}`);
    }
    const data = await response.json() as MenuResponse;
    menuCache = data.menus;
    return menuCache;
  } catch (error) {
    console.error('Saize MFM Replacer: Error fetching menu data', error);
    return [];
  }
}

export async function getMenuItem(id: string | number): Promise<MenuItem | undefined> {
  const menu = await fetchMenuData();
  // Convert input id to number for comparison since JSON id is number
  const searchId = Number(id);
  return menu.find(item => item.id === searchId);
}
