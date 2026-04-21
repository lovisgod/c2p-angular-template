import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { MasterCardCheckoutService } from '../../services/mastercard-checkout.service';

@Component({
  selector: 'app-card-list',
  templateUrl: './card-list.component.html',
  styleUrls: ['./card-list.component.scss']
})
export class CardListComponent implements OnInit {
  @Input() initialCards: any[] = [];
  @Output() cardSelected = new EventEmitter<any>();
  @Output() addCardRequested = new EventEmitter<void>();
  
  cards: any[] = [];
  selectedCardId: string = '';
  isLoading = true;
  errorMessage = '';
  isProcessing = false;
  showIframe = false;

  constructor(private masterCardService: MasterCardCheckoutService) {}

  ngOnInit(): void {
    // If initial cards are provided (after authentication), use them
    if (this.initialCards && this.initialCards.length > 0) {
      this.cards = this.initialCards;
      if (this.cards.length > 0) {
        this.selectedCardId = this.cards[0].srcDigitalCardId;
      }
      this.isLoading = false;
    } else {
      // Otherwise, fetch cards from Mastercard
      this.fetchCards();
    }
  }

  /**
   * Fetch cards from Mastercard SRC library
   */
  async fetchCards(): Promise<void> {
    try {
      this.isLoading = true;
      this.errorMessage = '';

      // Wait for Mastercard service to be initialized
      await this.masterCardService.waitForService();

      // Fetch the actual cards from Mastercard
      this.cards = await this.masterCardService.getCards();

      if (this.cards && this.cards.length > 0) {
        this.selectedCardId = this.cards[0].srcDigitalCardId;
      } else {
        console.log('No cards found, user needs to add a new card');
      }
    } catch (error) {
      console.error('Error fetching cards:', error);
      this.errorMessage = 'Failed to load saved cards. Please add a new card to continue.';
      this.cards = [];
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Handle card selection and proceed to checkout
   */
  async onContinue(): Promise<void> {
    const selectedCard = this.cards.find(card => card.srcDigitalCardId === this.selectedCardId);
    
    if (this.selectedCardId === 'manual' || !selectedCard) {
      // Navigate to manual entry
      this.cardSelected.emit({ type: 'manual' });
    } else {
      // Proceed with selected card checkout
      await this.checkoutWithCard(selectedCard);
    }
  }

  /**
   * Initiate checkout with the selected card
   */
  private async checkoutWithCard(selectedCard: any): Promise<void> {
    this.isProcessing = true;
    this.errorMessage = '';
    this.showIframe = true;

    try {
      const iframeContainer = document.getElementById('generic-iframe-container');
      const iframeWrapper = document.getElementById('generic-iframe-wrapper');

      if (!iframeContainer || !iframeWrapper) {
        throw new Error('Iframe container not found in DOM');
      }

      iframeContainer.classList.remove('hidden');

      // Create iframe for checkout
      const iframe = document.createElement('iframe');
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';
      iframeWrapper.appendChild(iframe);

      try {
        // Initiate checkout with the selected card
        const checkoutResult = await this.masterCardService.checkoutWithCard(
          selectedCard.srcDigitalCardId,
          iframe.contentWindow!,
          true
        );

        console.log('Checkout result:', checkoutResult);

        if (checkoutResult) {
          // Emit the checkout result to navigate to review page
          this.cardSelected.emit(checkoutResult);
        }
      } finally {
        // Clean up iframe
        iframeContainer.classList.add('hidden');
        if (iframeWrapper.contains(iframe)) {
          iframeWrapper.removeChild(iframe);
        }
      }
    } catch (error) {
      console.error('Checkout failed:', error);
      this.errorMessage = 'Checkout failed. Please try again.';
      this.showIframe = false;
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Request to add a new card (navigate to contact info)
   */
  onAddCard(): void {
    this.addCardRequested.emit();
  }
}
