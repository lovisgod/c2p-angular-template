/**
 * Type definitions for Mastercard SRC (Secure Remote Commerce) Checkout Service
 * This file provides TypeScript interfaces for the Mastercard checkout library
 */

/**
 * Digital card data returned from the SRC service
 */
export interface DigitalCardData {
  descriptorName: string;
  artUri: string;
  status: string;
  [key: string]: any;
}

/**
 * Card object returned from Mastercard SRC service
 */
export interface MasterCardDigitalCard {
  srcDigitalCardId: string;
  panLastFour: string;
  digitalCardData: DigitalCardData;
  paymentCardDescriptor: string;
  [key: string]: any;
}

/**
 * Card encryption parameters
 */
export interface CardEncryptionParams {
  primaryAccountNumber: string;
  panExpirationMonth: string;
  panExpirationYear: string;
  cardSecurityCode: string;
}

/**
 * Encrypted card data returned from encryption
 */
export interface EncryptedCardData {
  encryptedCard: string;
  cardBrand: string;
  [key: string]: any;
}

/**
 * Parameters for checkout with card
 */
export interface CheckoutWithCardParams {
  srcDigitalCardId: string;
  windowRef: Window;
  rememberMe: boolean;
}

/**
 * Parameters for checkout with new card
 */
export interface CheckoutWithNewCardParams {
  windowRef: Window;
  encryptedCard: string;
  cardBrand: string;
  rememberMe: boolean;
  recognitionTokenRequested: boolean;
}

/**
 * Checkout result returned from Mastercard service
 */
export interface CheckoutResult {
  headers?: {
    [key: string]: string;
  };
  checkoutResponse?: string;
  recognitionToken?: string;
  [key: string]: any;
}

/**
 * Mastercard checkout service interface
 */
export interface IMasterCardCheckoutService {
  getCards(): Promise<MasterCardDigitalCard[]>;
  
  checkoutWithCard(params: CheckoutWithCardParams): Promise<CheckoutResult>;
  
  encryptCard(cardData: CardEncryptionParams): Promise<EncryptedCardData>;
  
  checkoutWithNewCard(params: CheckoutWithNewCardParams): Promise<CheckoutResult>;
}

/**
 * Assertion function for validating Mastercard library is loaded
 */
export function assertMasterCardLibraryLoaded(value: any): asserts value is IMasterCardCheckoutService {
  if (!value) {
    throw new Error('Mastercard SRC library not loaded. Ensure the library script is included in index.html');
  }
}
