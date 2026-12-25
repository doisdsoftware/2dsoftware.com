export const PRODUCT_SELECT_EVENT = '2d:select-product';

export function selectProduct(id: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(PRODUCT_SELECT_EVENT, { detail: { id } }));
}
