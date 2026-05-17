export interface Ingredient {
  id: string;
  name: string;
  price: number;
  quantity: number;
  unit: string;
}

export interface RecipeItem {
  ingredientId: string;
  amountUsed: number;
}

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  recipe?: RecipeItem[];
}

export function ingredientUnitCost(ing: Ingredient): number {
  return ing.price / ing.quantity;
}

export function calculateRecipeCost(
  recipe: RecipeItem[] | undefined,
  ingredients: Ingredient[]
): number {
  if (!recipe?.length) return 0;
  return recipe.reduce((total, ri) => {
    const ing = ingredients.find((i) => i.id === ri.ingredientId);
    if (!ing) return total;
    return total + ingredientUnitCost(ing) * ri.amountUsed;
  }, 0);
}

export function profitMarginPercent(sellPrice: number, cost: number): number {
  if (sellPrice <= 0) return 0;
  return ((sellPrice - cost) / sellPrice) * 100;
}
