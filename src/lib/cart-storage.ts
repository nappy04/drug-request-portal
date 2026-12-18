import type { CartItem } from './types';

export const CART_KEY = 'drug-request-cart';
export const MAX_QTY = 99999;

/**
 * รองรับตะกร้าแบบเดิมที่เก็บเป็น { drugId: number }
 * โดยแปลงเป็น { drugId: { qty, mode } } อัตโนมัติ
 */
export const loadCart = (): Record<string, CartItem> => {
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    if (!value || typeof value !== 'object') return {};

    const result: Record<string, CartItem> = {};
    Object.entries(value).forEach(([id, item]: [string, any]) => {
      if (typeof item === 'number') {
        if (item > 0) result[id] = { qty: Math.floor(item), mode: 'unit' };
        return;
      }
      if (item && typeof item === 'object' && Number(item.qty) > 0) {
        result[id] = {
          qty: Math.floor(Number(item.qty)),
          mode: item.mode === 'prepack' ? 'prepack' : 'unit',
        };
      }
    });
    return result;
  } catch {
    return {};
  }
};
