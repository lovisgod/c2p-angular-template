import { Component, OnInit } from '@angular/core';
import { CheckoutStateService } from './services/checkout-state.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  currentStep = 1;
  cardsFromAuth: any[] = [];

  constructor(private checkoutStateService: CheckoutStateService) {}

  ngOnInit(): void {
    this.checkoutStateService.currentStep$.subscribe(step => {
      this.currentStep = step;
    });
  }

  /**
   * Handle checkout start from CartSummary
   */
  onCheckoutStarted(): void {
    console.log('Checkout started, navigating to card list');
    this.checkoutStateService.setCurrentStep(2);
  }

  /**
   * Handle card selection or request to add new card
   */
  onCardSelected(event: any): void {
    // Check if it's a special event type
    if (event.type === 'manual' || event.type === 'add-new-card') {
      // Navigate to manual card entry/contact info for authentication
      console.log('Add new card requested, navigating to contact info');
      this.checkoutStateService.setCurrentStep(5);
    } else {
      // It's checkout result data from card checkout
      console.log('Card checkout completed, navigating to review payment');
      this.checkoutStateService.setCheckoutData(event);
      this.checkoutStateService.setCurrentStep(3);
    }
  }

  /**
   * Request to add new card from CardList
   */
  onAddCardRequested(): void {
    console.log('Add card requested from card list, navigating to contact info');
    this.checkoutStateService.setCurrentStep(5);
  }

  /**
   * Handle contact info submission and authentication
   */
  onContactInfoSubmitted(details: any): void {
    console.log('Contact info submitted:', details);
    this.checkoutStateService.setCustomerDetails(details);
    // Will stay on step 5 until cards are retrieved
  }

  /**
   * Handle cards retrieved from authentication
   */
  onCardsRetrieved(event: any): void {
    console.log('Cards retrieved from authentication:', event.cards);
    this.cardsFromAuth = event.cards;
    // Navigate back to card list with the authenticated cards
    this.checkoutStateService.setCurrentStep(2);
  }

  /**
   * Handle card selection and proceed with checkout
   */
  onEnterPaymentSubmit(checkoutResult: any): void {
    console.log('Payment details submitted, navigating to review payment');
    this.checkoutStateService.setCheckoutData(checkoutResult);
    this.checkoutStateService.setCurrentStep(3);
  }

  /**
   * Handle payment review and completion
   */
  onReviewPaymentSubmit(paymentResult: any): void {
    console.log('Payment completed, navigating to confirmation');
    this.checkoutStateService.setPaymentResult(paymentResult);
    this.checkoutStateService.setCurrentStep(4);
  }
}
