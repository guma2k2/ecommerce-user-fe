import { httpRequest } from '@/shared/services';
import type { ApiResponse } from '@/shared/types';
import type {
  CheckoutSessionRequest,
  CheckoutSessionResponse,
  PaymentDetail,
  PaymentLedgerEntry,
  RefundPaymentRequest,
  RefundPaymentResponse,
} from '../types';

export const paymentService = {
  createCheckoutSession: async (
    payload: CheckoutSessionRequest,
    idempotencyKey?: string
  ): Promise<CheckoutSessionResponse> => {
    const response = await httpRequest.post<ApiResponse<CheckoutSessionResponse>>(
      '/payments/checkout-session',
      payload,
      idempotencyKey
        ? {
            headers: {
              'Idempotency-Key': idempotencyKey,
            },
          }
        : undefined
    );
    return response.data.data;
  },

  getPaymentDetail: async (paymentId: string): Promise<PaymentDetail> => {
    const response = await httpRequest.get<ApiResponse<PaymentDetail>>(
      `/payments/${encodeURIComponent(paymentId)}`
    );
    return response.data.data;
  },

  getPayments: async (): Promise<PaymentDetail[]> => {
    const response = await httpRequest.get<ApiResponse<PaymentDetail[]>>('/payments');
    return response.data.data;
  },

  getPaymentLedger: async (paymentId: string): Promise<PaymentLedgerEntry[]> => {
    const response = await httpRequest.get<ApiResponse<PaymentLedgerEntry[]>>(
      `/payments/${encodeURIComponent(paymentId)}/ledger`
    );
    return response.data.data;
  },

  requestRefund: async (
    paymentId: string,
    payload: RefundPaymentRequest,
    idempotencyKey?: string
  ): Promise<RefundPaymentResponse> => {
    const response = await httpRequest.post<ApiResponse<RefundPaymentResponse>>(
      `/payments/${encodeURIComponent(paymentId)}/refund`,
      payload,
      idempotencyKey
        ? {
            headers: {
              'Idempotency-Key': idempotencyKey,
            },
          }
        : undefined
    );
    return response.data.data;
  },
};
