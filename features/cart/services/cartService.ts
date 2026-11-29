import { httpRequest } from '@/shared/services';
import type { ApiResponse } from '@/shared/types';
import type {
  AddToCartRequest,
  Cart,
  UpdateCartQuantityRequest,
} from '../types';

export const cartService = {
  getCart: async (): Promise<Cart> => {
    const response = await httpRequest.get<ApiResponse<Cart>>('/carts');
    return response.data.data;
  },

  addToCart: async (payload: AddToCartRequest): Promise<Cart> => {
    const response = await httpRequest.post<ApiResponse<Cart>>('/carts', payload);
    return response.data.data;
  },

  updateQuantity: async (
    cartId: number,
    payload: UpdateCartQuantityRequest
  ): Promise<Cart> => {
    const response = await httpRequest.put<ApiResponse<Cart>>(
      `/carts/${cartId}`,
      payload
    );
    return response.data.data;
  },

  deleteCartItem: async (cartId: number): Promise<void> => {
    await httpRequest.delete<ApiResponse<null>>(`/carts/${cartId}`);
  },

  clearCart: async (): Promise<void> => {
    await httpRequest.delete<ApiResponse<null>>('/carts');
  },
};
