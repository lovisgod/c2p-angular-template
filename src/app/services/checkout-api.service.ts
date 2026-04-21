import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CheckoutApiService {
  private apiKey = '3f34bev5-55dc-4c2d-a971-3ec37175364k';
  private sandboxUrl = 'https://sandbox.api.mastercard.com/srci/api/checkout';
  private useMockApi = true; // Set to false for production

  constructor(private http: HttpClient) { }

  processCheckoutResponse(checkoutResponse: any): Observable<any> {
    return new Observable(observer => {
      try {
        const requestBody = {
          merchantTransactionId: checkoutResponse.headers['merchant-transaction-id'],
          dpaTransactionOptions: {
            transactionAmount: {
              transactionAmount: "100.0",
              transactionCurrencyCode: "USD"
            },
            paymentOptions: [{
              dynamicDataType: "CARD_APPLICATION_CRYPTOGRAM_SHORT_FORM"
            }]
          },
          srcDpaId: '6a41eb84-6286-4e3e-81ea-03ea07077f4f',
          checkoutType: "GUEST_CHECKOUT_TOKENIZATION",
          checkoutReference: {
            type: "ENCRYPTED_CARD",
            data: {
              encryptedCard: checkoutResponse.checkoutResponse
            }
          }
        };

        if (this.useMockApi) {
          this.getMockResponse(requestBody, observer);
        } else {
          this.makeApiCall(requestBody, checkoutResponse.headers['x-src-cx-flow-id'], observer);
        }
      } catch (error) {
        observer.error(error);
      }
    });
  }

  private getMockResponse(requestBody: any, observer: any): void {
    setTimeout(() => {
      const response = {
        merchantTransactionId: requestBody.merchantTransactionId,
        encryptedPayload: "eyJraWQiOiJtcGFzczAwOCIsImVuYyI6IkExMjhDQkMtSFMyNTYiLCJhbGciOiJSU0EtT0FFUC0yNTYifQ...",
        correlationId: "ba7a2034-3c9e-4d74-b0e9-d77435fd35d7",
        assuranceData: {
          verificationData: [{
            verificationType: "CARD",
            verificationEntity: "02",
            verificationMethod: "02",
            verificationResults: "05",
            verificationTimestamp: Date.now().toString()
          }]
        }
      };
      observer.next(response);
      observer.complete();
    }, 1000);
  }

  private makeApiCall(requestBody: any, flowId: string, observer: any): void {
    const headers = {
      'X-Openapi-Clientid': this.apiKey,
      'X-Src-Cx-Flow-Id': flowId,
      'Content-Type': 'application/json'
    };

    this.http.post(this.sandboxUrl, requestBody, { headers }).subscribe({
      next: (response) => {
        observer.next(response);
        observer.complete();
      },
      error: (error) => {
        observer.error(error);
      }
    });
  }

  decryptPayload(encryptedPayload: string): any {
    // Mock decryption - In production, this would use proper decryption
    return {
      paymentToken: "mockPaymentToken123",
      tokenExpiryDate: "2025-12-31",
      cardData: {
        maskedPan: "•••• •••• •••• 8785",
        expiry: "10/26"
      }
    };
  }
}
