
declare namespace google.payments.api {
  interface PaymentOptions {
    environment?: string;
    merchantInfo?: {
      merchantName?: string;
      merchantId?: string;
    };
    paymentDataCallbacks?: any;
  }

  interface IsReadyToPayRequest {
    apiVersion: number;
    apiVersionMinor: number;
    allowedPaymentMethods: any[];
    existingPaymentMethodRequired?: boolean;
  }

  interface IsReadyToPayResponse {
    result: boolean;
    paymentMethodPresent?: boolean;
  }

  interface PaymentDataRequest {
    apiVersion: number;
    apiVersionMinor: number;
    allowedPaymentMethods: any[];
    transactionInfo: {
      totalPriceStatus: string;
      totalPrice: string;
      currencyCode: string;
      countryCode: string;
    };
    merchantInfo: {
      merchantName: string;
      merchantId: string;
    };
    callbackIntents?: string[];
    [key: string]: any;
  }

  interface PaymentData {
    apiVersion: number;
    apiVersionMinor: number;
    paymentMethodData: {
      type: string;
      description: string;
      tokenizationData: {
        type: string;
        token: string;
      };
      info: {
        cardNetwork: string;
        cardDetails: string;
        billingAddress?: any;
      };
    };
    [key: string]: any;
  }

  class PaymentsClient {
    constructor(options: PaymentOptions);
    isReadyToPay(request: IsReadyToPayRequest): Promise<IsReadyToPayResponse>;
    loadPaymentData(request: PaymentDataRequest): Promise<PaymentData>;
    createButton(options: any): HTMLElement;
    prefetchPaymentData(request: PaymentDataRequest): void;
  }
}
