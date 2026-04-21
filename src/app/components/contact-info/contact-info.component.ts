import { Component, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MasterCardCheckoutService } from '../../services/mastercard-checkout.service';

@Component({
  selector: 'app-contact-info',
  templateUrl: './contact-info.component.html',
  styleUrls: ['./contact-info.component.scss']
})
export class ContactInfoComponent {
  @Output() contactInfoSubmitted = new EventEmitter<any>();
  @Output() cardsRetrieved = new EventEmitter<any>();
  
  contactForm: FormGroup;
  isProcessing = false;
  errorMessage = '';
  showIframe = false;

  constructor(
    private fb: FormBuilder,
    private masterCardService: MasterCardCheckoutService
  ) {
    this.contactForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]]
    });
  }

  /**
   * Handle contact form submission and authentication
   */
  async onSubmit(): Promise<void> {
    if (!this.contactForm.valid) {
      this.errorMessage = 'Please fill in all fields correctly';
      return;
    }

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

      // Create iframe for authentication
      const iframe = document.createElement('iframe');
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';
      iframeWrapper.appendChild(iframe);

      try {
        const requestParameters = {
          windowRef: iframe.contentWindow,
          requestRecognitionToken: true,
          accountReference: {
            consumerIdentity: {
              identityType: 'EMAIL_ADDRESS',
              identityValue: this.contactForm.value.email
            }
          }
        };

        console.log('Authenticating user with email:', this.contactForm.value.email);

        // Simulate authentication (in production, use actual SDK method)
        await this.authenticateUser(requestParameters);

        console.log('Authentication successful, retrieving cards...');

        // After authentication, retrieve the cards for this user
        const cards = await this.masterCardService.getCards();
        console.log('Cards retrieved after authentication:', cards);

        // Emit authentication success with contact details
        this.contactInfoSubmitted.emit({
          email: this.contactForm.value.email,
          phone: this.contactForm.value.phone,
          authenticated: true
        });

        // Emit the cards that were retrieved after authentication
        if (cards && cards.length > 0) {
          this.cardsRetrieved.emit({
            cards: cards
          });
        }
      } finally {
        // Clean up iframe
        iframeContainer.classList.add('hidden');
        if (iframeWrapper.contains(iframe)) {
          iframeWrapper.removeChild(iframe);
        }
      }

      this.showIframe = false;
      this.isProcessing = false;
    } catch (error: any) {
      console.error('Authentication error:', error);
      this.errorMessage = 'Authentication failed. Please try again.';
      this.showIframe = false;
      this.isProcessing = false;
    }
  }

  /**
   * Authenticate user with Mastercard service
   * In production, this would call the actual authentication endpoint
   */
  private authenticateUser(params: any): Promise<any> {
    return new Promise((resolve, reject) => {
      try {
        // Simulate authentication flow (in production, call actual SDK)
        setTimeout(() => {
          console.log('User authenticated with params:', params);
          resolve({ authenticated: true });
        }, 1500);
      } catch (error) {
        reject(error);
      }
    });
  }

  closeIframe(): void {
    this.showIframe = false;
  }
}
