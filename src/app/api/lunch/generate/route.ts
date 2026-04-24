import { NextRequest, NextResponse } from "next/server";
import { mockRestaurants, mockMenus } from "@/lib/mock-data";
import { TeamConfig, MenuItem, CartItem, LunchResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const config: TeamConfig = await req.json();

    // Validate
    if (!config.team_size || !config.budget_per_person) {
      return NextResponse.json({ error: "team_size and budget_per_person required" }, { status: 400 });
    }
    const vegCount = config.veg_count ?? config.team_size;
    const nvCount = config.nonveg_count ?? 0;

    // 1. Score restaurants: rating - (avg_price / budget)
    const scored = mockRestaurants
      .map((r) => {
        const menu = mockMenus[r.id];
        if (!menu || menu.length === 0) return null;

        const avgPrice = menu.reduce((s, m) => s + m.price, 0) / menu.length;
        const score = r.rating - avgPrice / config.budget_per_person;

        // Penalize if can't serve non-veg and we need it
        const hasNonVeg = menu.some((m) => !m.is_veg);
        if (nvCount > 0 && !hasNonVeg) return null;

        return { ...r, score: Math.round(score * 100) / 100 };
      })
      .filter(Boolean)
      .sort((a, b) => b!.score - a!.score) as (typeof mockRestaurants[0] & { score: number })[];

    if (scored.length === 0) {
      return NextResponse.json({ error: "No restaurants match your criteria" }, { status: 404 });
    }

    // 2. Build cart for top restaurant
    const winner = scored[0];
    const menu = mockMenus[winner.id];
    const cart = buildSimpleCart(menu, vegCount, nvCount, config.budget_per_person * config.team_size);

    // 3. Budget status
    const perPerson = Math.round(cart.subtotal / config.team_size);
    const budgetStatus =
      perPerson <= config.budget_per_person * 0.95
        ? "under"
        : perPerson <= config.budget_per_person * 1.05
          ? "at"
          : "over";

    const result: LunchResult = {
      restaurant: winner,
      cart: { items: cart.items, subtotal: cart.subtotal, per_person: perPerson },
      budget_status: budgetStatus as "under" | "at" | "over",
      alternatives: scored.slice(1, 4),
    };

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function buildSimpleCart(
  menu: MenuItem[],
  vegCount: number,
  nvCount: number,
  totalBudget: number
): { items: CartItem[]; subtotal: number } {
  const items: CartItem[] = [];
  let total = 0;

  // Pick veg mains: sort by rating desc, assign 1 per person across top items
  const vegItems = menu.filter((m) => m.is_veg).sort((a, b) => b.rating - a.rating);
  if (vegCount > 0 && vegItems.length > 0) {
    const varieties = Math.min(vegItems.length, Math.max(1, Math.ceil(vegCount / 3)));
    let remaining = vegCount;
    for (let i = 0; i < varieties && remaining > 0; i++) {
      const qty = i < varieties - 1 ? Math.ceil(remaining / (varieties - i)) : remaining;
      const item = vegItems[i];
      if (total + item.price * qty > totalBudget && items.length > 0) break;
      items.push({ name: item.name, qty, price: item.price, is_veg: true });
      total += item.price * qty;
      remaining -= qty;
    }
  }

  // Pick non-veg mains: same logic
  const nvItems = menu.filter((m) => !m.is_veg).sort((a, b) => b.rating - a.rating);
  if (nvCount > 0 && nvItems.length > 0) {
    const varieties = Math.min(nvItems.length, Math.max(1, Math.ceil(nvCount / 3)));
    let remaining = nvCount;
    for (let i = 0; i < varieties && remaining > 0; i++) {
      const qty = i < varieties - 1 ? Math.ceil(remaining / (varieties - i)) : remaining;
      const item = nvItems[i];
      if (total + item.price * qty > totalBudget && items.length > 0) break;
      items.push({ name: item.name, qty, price: item.price, is_veg: false });
      total += item.price * qty;
      remaining -= qty;
    }
  }

  return { items, subtotal: total };
}
