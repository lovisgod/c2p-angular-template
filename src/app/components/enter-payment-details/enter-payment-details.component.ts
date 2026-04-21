import { Component, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MasterCardCheckoutService } from '../../services/mastercard-checkout.service';

@Component({
  selector: 'app-enter-payment-details',
  templateUrl: './enter-payment-details.component.html',
  styleUrls: ['./enter-payment-details.component.scss']
})
export class EnterPaymentDetailsComponent {
  @Output() paymentSubmitted = new EventEmitter<any>();
  
  paymentForm: FormGroup;
  isProcessing = false;
  errorMessage = '';
  showIframe = false;

  constructor(
    private fb: FormBuilder,
    private masterCardService: MasterCardCheckoutService
  ) {
    this.paymentForm = this.fb.group({
      cardNumber: ['', [Validators.required]],
      expiry: ['', [Validators.required]],
      cvv: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]]
    });
  }

  formatCardNumber(event: any): void {
    const input = event.target;
    let value = input.value.replace(/\D/g, '');
    value = value.replace(/(.{4})/g, '$1 ').trim();
    this.paymentForm.patchValue({ cardNumber: value });
  }

  formatExpiryDate(event: any): void {
    const input = event.target;
    let value = input.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    this.paymentForm.patchValue({ expiry: value });
  }

  formatCVV(event: any): void {
    const input = event.target;
    input.value = input.value.replace(/\D/g, '').slice(0, 3);
    this.paymentForm.patchValue({ cvv: input.value });
  }

  /**
   * Handle card form submission
   */
  async onSubmit(): Promise<void> {
    if (!this.paymentForm.valid) {
      this.errorMessage = 'Please fill in all card details correctly';
      return;
    }

    this.isProcessing = true;
    this.errorMessage = '';
    this.showIframe = true;

    try {
      // Wait for Mastercard service to be initialized
      await this.masterCardService.waitForService();

      const cardData = {
        cardNumber: this.paymentForm.value.cardNumber,
        expiry: this.paymentForm.value.expiry,
        cvv: this.paymentForm.value.cvv
      };

      // Prepare card encryption parameters
      const encryptCardParams = {
        primaryAccountNumber: cardData.cardNumber.replace(/\s/g, ''),
        panExpirationMonth: cardData.expiry.split('/')[0],
        panExpirationYear: '20' + cardData.expiry.split('/')[1],
        cardSecurityCode: cardData.cvv
      };

      console.log('Encrypting card...');

      // Encrypt the card using Mastercard service
      const encryptedCardData = await this.masterCardService.encryptCard(encryptCardParams);
      console.log('Card encrypted successfully');

      // Create iframe for checkout
      const iframeContainer = document.getElementById('generic-iframe-container');
      const iframeWrapper = document.getElementById('generic-iframe-wrapper');

      if (!iframeContainer || !iframeWrapper) {
        throw new Error('Iframe container not found in DOM');
      }

      iframeContainer.classList.remove('hidden');

      const iframe = document.createElement('iframe');
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';
      iframeWrapper.appendChild(iframe);

      try {
        console.log('Initiating checkout with new card...');

        // Initiate checkout with the encrypted card
        const checkoutResult = await this.masterCardService.checkoutWithNewCard(
          encryptedCardData.encryptedCard,
          encryptedCardData.cardBrand,
          iframe.contentWindow!,
          true,
          true
        );

        console.log('Card checkout successful:', checkoutResult);

        // Save recognition token for future use if needed
        if (checkoutResult.recognitionToken) {
          document.cookie = `recognitionToken=${checkoutResult.recognitionToken}; max-age=15552000; path=/; secure; samesite=strict`;
        }

        // Emit the checkout result to the parent component
        this.paymentSubmitted.emit(checkoutResult);
      } finally {
        // Clean up iframe
        iframeContainer.classList.add('hidden');
        if (iframeWrapper.contains(iframe)) {
          iframeWrapper.removeChild(iframe);
        }
      }
    } catch (error: any) {
      console.error('Payment submission failed:', error);
      this.errorMessage = 'Card encryption or checkout failed. Please try again.';
    } finally {
      this.showIframe = false;
      this.isProcessing = false;
    }
  }

  closeIframe(): void {
    this.showIframe = false;
  }
}
