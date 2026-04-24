export interface TeamConfig {
  team_size: number;
  budget_per_person: number;
  veg_count: number;
  nonveg_count: number;
  delivery_address: string;
}

export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  eta_minutes: number;
  cuisines: string[];
  image_url: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  is_veg: boolean;
  rating: number;
  category: string;
}

export interface CartItem {
  name: string;
  qty: number;
  price: number;
  is_veg: boolean;
}

export interface LunchResult {
  restaurant: Restaurant & { score: number };
  cart: {
    items: CartItem[];
    subtotal: number;
    per_person: number;
  };
  budget_status: "under" | "at" | "over";
  alternatives: (Restaurant & { score: number })[];
}
