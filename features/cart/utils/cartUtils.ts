import type { CartItem } from '../types';

export function calculateCartTotals(items: CartItem[] = []): {
  totalQuantity: number;
  totalPrice: number;
} {
  return items.reduce(
    (acc, item) => ({
      totalQuantity: acc.totalQuantity + item.quantity,
      totalPrice: acc.totalPrice + item.subtotal,
    }),
    { totalQuantity: 0, totalPrice: 0 }
  );
}

export function isItemStockExceeded(item: CartItem): boolean {
  return item.quantity > item.variant.stockQuantity;
}

export function isItemOutOfStock(item: CartItem): boolean {
  return item.variant.stockQuantity <= 0;
}

export function formatCartBadgeCount(count: number): string {
  if (count <= 0) return '0';
  if (count > 99) return '99+';
  return String(count);
}
