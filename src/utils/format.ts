import type { CartItem, Product } from '../types';

export const WHATSAPP_NUMBER = '256705095779';
export const WHATSAPP_DISPLAY = '+256 705 095779';
export const WHATSAPP_CHAT_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

export function formatUGX(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `UGX ${safe.toLocaleString('en-US')}`;
}

export function buildWhatsAppSingleOrderUrl(
  product: Product,
  size: string,
  quantity = 1
): string {
  const subtotal = product.price * quantity;
  const message =
    `Hello Marko Fashion, I would like to place an order:\n` +
    `1. ${product.title} (Size: ${size}) x${quantity} - ${formatUGX(subtotal)}\n\n` +
    `Total: ${formatUGX(subtotal)}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppBagOrderUrl(
  items: CartItem[],
  totalAmount: number
): string {
  const lines = items.map((item, idx) => {
    const subtotal = item.product.price * item.quantity;
    return `${idx + 1}. ${item.product.title} (Size: ${item.size}) x${item.quantity} - ${formatUGX(subtotal)}`;
  });

  const message =
    `Hello Marko Fashion, I would like to place an order:\n` +
    `${lines.join('\n')}\n\n` +
    `Total: ${formatUGX(totalAmount)}`;

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
