import { Injectable } from '@angular/core';
import {
  IMasterCardCheckoutService,
  MasterCardDigitalCard,
  CardEncryptionParams,
  EncryptedCardData,
  CheckoutResult,
  assertMasterCardLibraryLoaded
} from './mastercard-types';

declare global {
  interface Window {
    mcCheckoutService: IMasterCardCheckoutService;
  }
}

@Injectable({
  providedIn: 'root'
})
export class MasterCardCheckoutService {
  private mcCheckoutService: IMasterCardCheckoutService | null = null;

  constructor() {
    this.initializeCheckoutService();
  }

  /**
   * Initialize the Mastercard SRC checkout service
   */
  private initializeCheckoutService(): void {
    // Wait for the Mastercard library to be loaded
    if (typeof window !== 'undefined' && window.mcCheckoutService) {
      this.mcCheckoutService = window.mcCheckoutService;
    } else {
      console.warn('Mastercard SRC library not yet loaded. Retrying...');
      setTimeout(() => this.initializeCheckoutService(), 100);
    }
  }

  /**
   * Get all saved cards for the user
   */
  async getCards(): Promise<MasterCardDigitalCard[]> {
    assertMasterCardLibraryLoaded(this.mcCheckoutService);

    try {
      const cards = await this.mcCheckoutService.getCards();
      return cards || [];
    } catch (error) {
      console.error('Error fetching cards:', error);
      throw error;
    }
  }

  /**
   * Initiate checkout with a saved card
   * @param srcDigitalCardId - The ID of the card to use
   * @param windowRef - The iframe window reference for displaying the checkout UI
   * @param rememberMe - Whether to save this card for future use
   */
  async checkoutWithCard(
    srcDigitalCardId: string,
    windowRef: Window,
    rememberMe: boolean = true
  ): Promise<CheckoutResult> {
    assertMasterCardLibraryLoaded(this.mcCheckoutService);

    try {
      const parameters = {
        srcDigitalCardId,
        windowRef,
        rememberMe
      };

      const checkoutResult = await this.mcCheckoutService.checkoutWithCard(parameters);
      return checkoutResult;
    } catch (error) {
      console.error('Error during card checkout:', error);
      throw error;
    }
  }

  /**
   * Encrypt a new card for checkout
   * @param cardData - The card details to encrypt
   */
  async encryptCard(cardData: CardEncryptionParams): Promise<EncryptedCardData> {
    assertMasterCardLibraryLoaded(this.mcCheckoutService);

    try {
      const encryptedCardData = await this.mcCheckoutService.encryptCard(cardData);
      return encryptedCardData;
    } catch (error) {
      console.error('Error encrypting card:', error);
      throw error;
    }
  }

  /**
   * Initiate checkout with a new card
   * @param encryptedCard - The encrypted card data
   * @param cardBrand - The card brand (determined during encryption)
   * @param windowRef - The iframe window reference for displaying the checkout UI
   * @param rememberMe - Whether to save this card for future use
   * @param recognitionTokenRequested - Whether to request a recognition token
   */
  async checkoutWithNewCard(
    encryptedCard: string,
    cardBrand: string,
    windowRef: Window,
    rememberMe: boolean = true,
    recognitionTokenRequested: boolean = true
  ): Promise<CheckoutResult> {
    assertMasterCardLibraryLoaded(this.mcCheckoutService);

    try {
      const checkoutParams = {
        windowRef,
        encryptedCard,
        cardBrand,
        rememberMe,
        recognitionTokenRequested
      };

      const checkoutResult = await this.mcCheckoutService.checkoutWithNewCard(checkoutParams);
      return checkoutResult;
    } catch (error) {
      console.error('Error during new card checkout:', error);
      throw error;
    }
  }

  /**
   * Check if the Mastercard service is available
   */
  isAvailable(): boolean {
    return !!this.mcCheckoutService;
  }

  /**
   * Wait for service to be initialized (with timeout)
   */
  async waitForService(timeoutMs: number = 5000): Promise<void> {
    const startTime = Date.now();
    
    while (!this.mcCheckoutService && Date.now() - startTime < timeoutMs) {
      await new Promise(resolve => setTimeout(resolve, 100));
      if (typeof window !== 'undefined' && window.mcCheckoutService) {
        this.mcCheckoutService = window.mcCheckoutService;
      }
    }

    if (!this.mcCheckoutService) {
      throw new Error('Mastercard checkout service failed to initialize within timeout period');
    }
  }
}
