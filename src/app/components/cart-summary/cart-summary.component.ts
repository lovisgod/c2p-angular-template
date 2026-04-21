import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { MasterCardCheckoutService } from '../../services/mastercard-checkout.service';

@Component({
  selector: 'app-cart-summary',
  templateUrl: './cart-summary.component.html',
  styleUrls: ['./cart-summary.component.scss']
})
export class CartSummaryComponent implements OnInit {
  @Output() checkoutStarted = new EventEmitter<void>();

  isInitializing = false;
  errorMessage = '';
  cartItems = [
    {
      id: 1,
      name: 'Wooden Chair',
      price: 79.99,
      image: 'https://via.placeholder.com/80'
    }
  ];

  constructor(private masterCardService: MasterCardCheckoutService) {}

  ngOnInit(): void {
    this.initializeMastercardService();
  }

  /**
   * Initialize the Mastercard SRC Checkout Service
   * This must be done before any checkout operations
   */
  private initializeMastercardService(): void {
    this.isInitializing = true;
    this.errorMessage = '';

    try {
      // Get recognition token from cookie if available
      const recognitionToken = this.getRecognitionToken();

      // Initialize Mastercard service with required parameters
      const params = {
        srcDpaId: '1e2666a3-27cf-4476-a714-3007fe08d173', // DPA Identifier
        recognitionToken: recognitionToken || undefined, // Optional, skip auth if available
        dpaData: {
          dpaName: 'legendreSampleShop' // Required
        },
        dpaTransactionOptions: {
          dpaLocale: 'en_US' // Required
        },
        cardBrands: ['mastercard', 'visa'] // Required
      };

      console.log('Initializing Mastercard Checkout Service with params:', params);

      // Call mcCheckoutService.init() asynchronously
      this.initMastercardAsync(params);
    } catch (error: any) {
      console.error('Error during initialization:', error);
      this.errorMessage = 'Failed to initialize checkout service.';
      this.isInitializing = false;
    }
  }

  /**
   * Initialize Mastercard service asynchronously
   */
  private async initMastercardAsync(params: any): Promise<void> {
    try {
      // Create and call the initialization
      if (typeof window !== 'undefined' && (window as any).MastercardCheckoutServices) {
        const mcCheckoutService = new (window as any).MastercardCheckoutServices();
        const result = await mcCheckoutService.init(params);
        
        console.log('Mastercard Checkout Service initialized successfully:', result);
        
        // Update the global reference
        (window as any).mcCheckoutService = mcCheckoutService;
        
        this.isInitializing = false;
      } else {
        // Fallback: wait and retry
        setTimeout(() => {
          if ((window as any).MastercardCheckoutServices) {
            const mcCheckoutService = new (window as any).MastercardCheckoutServices();
            mcCheckoutService.init(params).then(() => {
              (window as any).mcCheckoutService = mcCheckoutService;
              this.isInitializing = false;
              console.log('Mastercard service initialized on retry');
            });
          }
        }, 500);
      }
    } catch (error: any) {
      console.error('Error initializing Mastercard service:', error);
      this.errorMessage = 'Failed to initialize Mastercard service. Please refresh the page.';
      this.isInitializing = false;
    }
  }

  /**
   * Get recognition token from browser cookie
   */
  private getRecognitionToken(): string | null {
    const regex = new RegExp('(^| )recognitionToken=([^;]+)');
    const match = document.cookie.match(regex);
    const token = match ? decodeURIComponent(match[2]) : null;
    
    if (token) {
      console.log('Recognition token found in cookie:', token);
    }
    
    return token;
  }

  /**
   * Get total amount from cart items
   */
  get cartTotal(): number {
    return this.cartItems.reduce((sum, item) => sum + item.price, 0);
  }

  /**
   * Handle checkout start
   */
  onStartCheckout(): void {
    if (this.isInitializing) {
      return; // Still initializing
    }

    console.log('Starting checkout...');
    this.checkoutStarted.emit();
  }
}
