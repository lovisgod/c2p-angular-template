import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CheckoutApiService } from '../../services/checkout-api.service';
import { CheckoutStateService } from '../../services/checkout-state.service';

@Component({
  selector: 'app-review-payment',
  templateUrl: './review-payment.component.html',
  styleUrls: ['./review-payment.component.scss']
})
export class ReviewPaymentComponent implements OnInit {
  @Output() paymentCompleted = new EventEmitter<any>();
  
  isProcessing = false;
  errorMessage = '';
  checkoutData: any;
  customerDetails: any;

  constructor(
    private checkoutApiService: CheckoutApiService,
    private checkoutStateService: CheckoutStateService
  ) {}

  ngOnInit(): void {
    this.checkoutStateService.checkoutData$.subscribe(data => {
      this.checkoutData = data;
    });

    this.checkoutStateService.customerDetails$.subscribe(details => {
      this.customerDetails = details;
    });
  }

  async processPayment(): Promise<void> {
    this.isProcessing = true;
    this.errorMessage = '';

    try {
      const serverResponse = await new Promise((resolve, reject) => {
        this.checkoutApiService.processCheckoutResponse(this.checkoutData).subscribe({
          next: (response) => resolve(response),
          error: (error) => reject(error)
        });
      });

      const decryptedData = this.checkoutApiService.decryptPayload(
        (serverResponse as any).encryptedPayload
      );

      this.paymentCompleted.emit({
        checkoutData: this.checkoutData,
        serverResponse,
        decryptedData,
        amount: 154.99,
        customerDetails: this.customerDetails
      });

      this.isProcessing = false;
    } catch (error: any) {
      this.errorMessage = 'Payment processing failed. Please try again.';
      this.isProcessing = false;
    }
  }
}
