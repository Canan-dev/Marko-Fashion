import React, { useEffect } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppBagOrderUrl, formatUGX } from '../utils/format';

export const ShoppingBagDrawer: React.FC = () => {
  const {
    cart,
    isBagOpen,
    setIsBagOpen,
    updateQuantity,
    removeFromBag,
    clearBag,
    totalItems,
    totalAmount,
  } = useStore();

  useEffect(() => {
    if (!isBagOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsBagOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBagOpen, setIsBagOpen]);

  if (!isBagOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => setIsBagOpen(false)}
        className="fixed inset-0 bg-[#18181B]/50 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-out Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md bg-[#FAF8F5] h-full flex flex-col border-l border-[#E5E0D8] shadow-2xl"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E5E0D8] flex items-center justify-between bg-[#FAF8F5]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#B45309]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#18181B]">
              Shopping Bag ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsBagOpen(false)}
            aria-label="Close shopping bag"
            className="p-2 rounded-full hover:bg-[#F2EFE9] text-[#57534E] hover:text-[#18181B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#F2EFE9] border border-[#E5E0D8] flex items-center justify-center text-[#57534E]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="font-editorial text-2xl font-semibold text-[#18181B]">
                  Your bag is empty
                </p>
                <p className="text-sm text-[#57534E] max-w-xs">
                  Explore our Shirts &amp; Tops and Denim &amp; Trousers collections to add pieces to your order.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBagOpen(false)}
                className="px-6 py-2.5 rounded-full bg-[#B45309] text-[#FAF8F5] text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.product.id}-${item.size}`}
                className="flex gap-4 p-3.5 rounded-2xl bg-[#F2EFE9] border border-[#E5E0D8]"
              >
                <img
                  src={item.product.image_url}
                  alt={item.product.title}
                  className="w-20 h-24 rounded-xl object-cover shrink-0 bg-[#E5E0D8]"
                />

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-editorial text-lg font-semibold text-[#18181B] leading-snug line-clamp-2">
                        {item.product.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromBag(item.product.id, item.size)}
                        aria-label={`Remove ${item.product.title}`}
                        className="p-1 text-[#57534E] hover:text-red-600 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#57534E] mt-0.5">
                      Size: <strong className="text-[#18181B]">{item.size}</strong> ·{' '}
                      {formatUGX(item.product.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full bg-[#FAF8F5] border border-[#E5E0D8] p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, item.size, -1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[#F2EFE9] text-[#18181B] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold text-[#18181B]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, item.size, 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[#F2EFE9] text-[#18181B] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#18181B]">
                      {formatUGX(item.product.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#E5E0D8] bg-[#F2EFE9] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#57534E]">
                Total Amount
              </span>
              <span className="text-xl font-bold text-[#18181B]">
                {formatUGX(totalAmount)}
              </span>
            </div>

            <a
              href={buildWhatsAppBagOrderUrl(cart, totalAmount)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-6 rounded-full bg-[#15803D] hover:bg-[#166534] text-[#FAF8F5] text-sm font-semibold uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order All via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={clearBag}
              className="w-full text-center text-xs font-medium text-[#57534E] hover:text-[#18181B] transition-colors cursor-pointer"
            >
              Clear Shopping Bag
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
