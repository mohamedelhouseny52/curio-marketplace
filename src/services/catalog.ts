import { categories, products, reviewsFor, user } from "@/mocks/catalog";
import type { Preferences, Product, Review, User } from "@/types/market";

export const productService = {
  async list(): Promise<Product[]> { return products; },
  async get(id: string): Promise<Product | null> { return products.find((product) => product.id === id) ?? null; },
  async reviews(id: string): Promise<Review[]> {
    const product = await productService.get(id);
    return product ? reviewsFor(product) : [];
  },
  async getMany(ids: string[]): Promise<Product[]> {
    const index = new Map(products.map((product) => [product.id, product]));
    return ids.flatMap((id) => { const item = index.get(id); return item ? [item] : []; });
  },
  async categories() { return categories; },
};
export const userService = {
  async get(): Promise<User> { return user; },
  async updatePreferences(_userId: string, preferences: Preferences): Promise<Preferences> {
    void _userId;
    return preferences;
  },
};
