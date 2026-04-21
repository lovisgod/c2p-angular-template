# Click to Pay Checkout - Angular Implementation

A modern Angular application for integrating Mastercard Click to Pay (Secure Remote Commerce) checkout functionality with complete authentication, card management, and secure payment processing.

## Features

- ✅ Complete Click to Pay checkout flow matching vanilla JS implementation
- ✅ Mastercard SRC library integration with proper initialization
- ✅ Card encryption and secure payment processing
- ✅ User authentication with email verification
- ✅ Saved cards management and retrieval
- ✅ Recognition token support for returning customers
- ✅ Responsive design with Tailwind CSS
- ✅ Component-based architecture with RxJS state management
- ✅ Comprehensive form validation and error handling
- ✅ Secure iframe-based checkout flows

---

## System Architecture & Design

### Architecture Overview

The application follows a **layered architecture pattern** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│             (Angular Components & Templates)                 │
├─────────────────────────────────────────────────────────────┤
│         Business Logic Layer (Services & State)              │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │ CheckoutState    │  │ MasterCardSVC    │                 │
│  │ Service (RxJS)   │  │ (SDK Wrapper)    │                 │
│  └──────────────────┘  └──────────────────┘                 │
├─────────────────────────────────────────────────────────────┤
│            Data Integration Layer                            │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │ CheckoutApiSVC   │  │ External APIs    │                 │
│  │ (HTTP Client)    │  │ & Mastercard SDK │                 │
│  └──────────────────┘  └──────────────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

### Component Layer Architecture

```
AppComponent (Root)
│
├── Step 1: CartSummaryComponent
│   └─ Initialize Mastercard SRC Service
│   └─ Display cart items and totals
│   └─ Emit: checkoutStarted() → Step 2
│
├── Step 2: CardListComponent
│   ├─ Fetch saved cards via getCards()
│   ├─ Display available cards
│   ├─ Emit: cardSelected(result) → Step 3 (checkout result)
│   └─ Emit: addCardRequested() → Step 5 (authentication)
│
├── Step 3: ReviewPaymentComponent
│   ├─ Display encrypted card & totals
│   ├─ Process payment via API
│   └─ Emit: paymentCompleted(result) → Step 4
│
├── Step 4: ConfirmationComponent (Future)
│   └─ Display order confirmation
│
├── Step 5: ContactInfoComponent
│   ├─ Collect email & phone
│   ├─ Authenticate user via iframe
│   ├─ Retrieve cards after auth
│   ├─ Emit: contactInfoSubmitted(details)
│   └─ Emit: cardsRetrieved(cards) → Back to Step 2
│
└── Step 100: EnterPaymentDetailsComponent
    ├─ Manual card entry form
    ├─ Card encryption via encryptCard()
    ├─ Checkout via checkoutWithNewCard()
    └─ Emit: paymentSubmitted(result) → Step 3
```

### Complete Checkout State Flow

```
START
  │
  └─→ [Step 1] CartSummary
      │
      ├─ Initialize Mastercard Service
      │  (srcDpaId, recognition token, card brands)
      │
      └─→ User clicks "Pay with Card"
          │
          └─→ [Step 2] CardList
              │
              ├─ Fetch cards (if no auth yet)
              │
              ├─ If cards exist:
              │ │
              │ ├─→ Select card
              │ │   └─→ checkoutWithCard(cardId, iframe) 
              │ │       └─→ [Step 3] ReviewPayment
              │ │
              │ └─→ Add new card request
              │     └─→ [Step 5] ContactInfo
              │
              └─ If no cards:
                  │
                  └─→ [Step 5] ContactInfo
                      │
                      ├─ User enters email & phone
                      │
                      ├─ Authenticate via iframe
                      │
                      ├─ Retrieve cards after auth
                      │
                      └─→ Back to [Step 2] CardList
                          (with cards populated)
                              │
                              └─→ Now display saved cards
                                  │
                                  └─ User selects card
                                      └─→ [Step 3] ReviewPayment

[Step 3] ReviewPayment
      │
      ├─ Display payment summary
      │
      ├─ Process via API
      │  (process encrypted card data)
      │
      └─→ [Step 4] Confirmation
          │
          └─ SUCCESS ✅

[Step 100] EnterPaymentDetails (Manual card entry)
      │
      ├─ User enters: number, expiry, CVV
      │
      ├─ Form validation
      │
      ├─ Encrypt via encryptCard()
      │
      ├─ Checkout via checkoutWithNewCard(encrypted, iframe)
      │
      └─→ [Step 3] ReviewPayment
```

---

## Service Layer Architecture

### 1. **CheckoutStateService** - State Management
```typescript
// Manages global application state using RxJS BehaviorSubjects
⊕ currentStep$: Observable<number>  // Current UI step (1-100)
⊕ customerDetails$: Observable     // User contact info
⊕ checkoutData$: Observable        // Encrypted card data
⊕ paymentResult$: Observable       // Final payment result

Methods:
• setCurrentStep(step)
• setCustomerDetails(details)
• setCheckoutData(data)
• setPaymentResult(result)
```

### 2. **MasterCardCheckoutService** - SDK Wrapper
```typescript
// Wraps Mastercard SRC SDK with type-safe async methods
⊕ getCards(): Promise<Card[]>
  └─ Fetches user's saved digital cards

⊕ checkoutWithCard(cardId, iframe, rememberMe): Promise<CheckoutResult>
  └─ Initiates checkout with saved card via iframe

⊕ encryptCard(cardData): Promise<EncryptedCardData>
  └─ Encrypts card details for transmission

⊕ checkoutWithNewCard(encrypted, brand, iframe, ...): Promise<CheckoutResult>
  └─ Completes checkout with newly encrypted card

⊕ waitForService(timeout): Promise<void>
  └─ Waits for SDK to fully initialize
```

### 3. **CheckoutApiService** - API Integration
```typescript
// Handles backend communication for payment processing
⊕ processCheckoutResponse(checkoutResponse): Observable<PaymentResponse>
  └─ Sends encrypted card to server for processing

⊕ decryptPayload(encryptedPayload): PaymentData
  └─ Decrypts server response (in production, server-side)
```

### 4. **Type System** - mastercard-types.ts
```typescript
// Type-safe interfaces for Mastercard SDK
⊕ IMasterCardCheckoutService  // SDK service interface
⊕ MasterCardDigitalCard       // Card object structure
⊕ CardEncryptionParams        // Card data for encryption
⊕ EncryptedCardData           // Encrypted card response
⊕ CheckoutResult              // Checkout operation result
```

---

## Component Details

### CartSummaryComponent
**Purpose:** Landing page and Mastercard Service initialization
```
• Displays shopping cart items and total
• Initializes Mastercard SRC Service with:
  - srcDpaId (merchant identifier)
  - recognition token (if returning customer)
  - dpaName & locale configuration
  - Supported card brands
• Emits: checkoutStarted() event
• Flow: [Step 1] → [Step 2] (CardList)
```

### CardListComponent
**Purpose:** Card selection and management
```
• Displays saved cards (if available)
• Interactive card selection with radio buttons
• Handles checkout via iframe
• Fallback: Manual entry option
• Flow:
  - Select card → checkoutWithCard() → [Step 3]
  - Add new card → [Step 5] (ContactInfo)
  - No cards → [Step 5] (ContactInfo)
```

### ContactInfoComponent
**Purpose:** User authentication and card retrieval
```
• Collects email & phone information
• Authenticates user via iframe
• Retrieves user's saved cards after authentication
• Recognition token handling
• Flow:
  - Submit form → Authenticate → Get cards
  - Return to CardList with authenticated cards
```

### EnterPaymentDetailsComponent
**Purpose:** Manual card entry and encryption
```
• Form-based card data collection
• Real-time formatting (card #, expiry, CVV)
• Client-side card encryption via SDK
• Checkout with encrypted card via iframe
• Recognition token storage for future use
• Flow: [Step 100] → [Step 3] (ReviewPayment)
```

### ReviewPaymentComponent
**Purpose:** Final payment processing
```
• Display payment summary
• Call backend API for payment processing
• Handle encrypted card data transmission
• Error handling and user feedback
• Flow: [Step 3] → [Step 4] (Confirmation)
```

---

## Data Flow & State Management

### State Management Pattern (RxJS)
```
Component 1 ─→ Service (setCurrentStep)
               │
               └─→ BehaviorSubject ─→ Observable Stream
                                        │
                                        └─→ All subscribed Components
                                            (auto-update on change)
```

### Component Communication
```
┌─────────────────────────────────────────────┐
│       AppComponent (Root - Step Orchestrator)│
└─────────────────────────────────────────────┘
        ↑                           ↑
        │ @Output() events          │ [step] binding
        │                           │
┌───────┴──────────────────────────┴──────────┐
│          Child Components                    │
│  (CartSummary, CardList, ContactInfo, ...)  │
│          emit custom events                  │
└────────────────────────────────────────────┘
```

### Event-Driven Architecture
```
User Action ─→ Component Handler ─→ Emit Event ─→ Parent Handler
                                                    │
                                                    └─→ Update State (Service)
                                                        │
                                                        └─→ Notify Subscribers
                                                            │
                                                            └─→ Update UI
```

---

## Security Architecture

### Card Data Encryption
```
1. User enters card → Form component
2. Client validates card data
3. Call SDK: encryptCard(cardData)
4. Mastercard SDK encrypts (client-side)
5. Send encrypted data to server only
6. Never transmit unencrypted card data
```

### Recognition Token Management
```
1. After successful authentication
2. Mastercard SDK returns recognition token
3. Store token in secure cookie:
   - httpOnly: true
   - secure: true (HTTPS only)
   - sameSite: strict
   - maxAge: 15552000 (6 months)
4. On return visit, check cookie
5. Pass recognition token to init()
   → Skip authentication step
```

### Iframe Security
```
• Checkout flows use sandboxed iframes
• Sensitive operations happen in iframe
• Parent page never accesses iframe content
• Proper origin validation
• Content Security Policy configured
```

---

## API Integration Points

### 1. Mastercard SRC SDK (Browser)
```
✓ mcCheckoutService.init(params)
✓ mcCheckoutService.getCards()
✓ mcCheckoutService.checkoutWithCard(params)
✓ mcCheckoutService.encryptCard(cardData)
✓ mcCheckoutService.checkoutWithNewCard(params)
```

### 2. Backend API Endpoints
```
POST /api/checkout
├─ Input: { encryptedCard, merchantTransactionId, ... }
├─ Processing: Decrypt, process payment
└─ Return: { paymentToken, status, correlationId }
```

### 3. External Services
```
• Mastercard SRC Checkout Service (JavaScript SDK)
  - Hosted at: sandbox.src.mastercard.com
  - Loaded in index.html dynamically
  
• Payment Authorization Networks
  - Visa, Mastercard, Verve
  - Routed via Mastercard SRC platform
```

---

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── cart-summary/
│   │   │   ├── cart-summary.component.ts      # Initialize service
│   │   │   ├── cart-summary.component.html    # Cart display
│   │   │   └── cart-summary.component.scss
│   │   │
│   │   ├── card-list/
│   │   │   ├── card-list.component.ts         # Fetch & select cards
│   │   │   ├── card-list.component.html       # Card list UI
│   │   │   └── card-list.component.scss
│   │   │
│   │   ├── contact-info/
│   │   │   ├── contact-info.component.ts      # Authentication
│   │   │   ├── contact-info.component.html    # Form UI
│   │   │   └── contact-info.component.scss
│   │   │
│   │   ├── enter-payment-details/
│   │   │   ├── enter-payment-details.component.ts  # Manual entry & encrypt
│   │   │   ├── enter-payment-details.component.html
│   │   │   └── enter-payment-details.component.scss
│   │   │
│   │   └── review-payment/
│   │       ├── review-payment.component.ts    # Payment processing
│   │       ├── review-payment.component.html
│   │       └── review-payment.component.scss
│   │
│   ├── services/
│   │   ├── mastercard-checkout.service.ts     # SDK wrapper (type-safe)
│   │   ├── mastercard-types.ts                # Type definitions
│   │   ├── checkout-state.service.ts          # State management (RxJS)
│   │   └── checkout-api.service.ts            # Backend integration
│   │
│   ├── app.component.ts                       # Root orchestrator
│   ├── app.component.html                     # Main template
│   ├── app.module.ts                          # Module declarations
│   └── app.component.scss
│
├── index.html                                  # Entry point + SDK loading
├── main.ts                                     # Bootstrap
├── styles.scss                                 # Global styles
└── tailwind.config.js                          # Tailwind configuration
```

---

## Installation & Setup

```bash
# Install dependencies
npm install

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Development server
ng serve

# Build for production
ng build --prod
```

## Key Configuration

### src/index.html
```html
<!-- Mastercard SRC SDK -->
<script src="https://sandbox.src.mastercard.com/srci/integration/2/lib.js?srcDpaId=YOUR_DPA_ID&locale=en_US"></script>
```

### src/app/components/cart-summary/cart-summary.component.ts
```typescript
const params = {
  srcDpaId: '1e2666a3-...',              // Update with your DPA ID
  dpaName: 'legendreSampleShop',         // Update with your merchant name
  cardBrands: ['mastercard', 'visa', 'verve']
};
```

## Technologies Used

- **Frontend Framework:** Angular 17
- **Styling:** Tailwind CSS 3
- **Language:** TypeScript 5
- **State Management:** RxJS 7
- **Forms:** Angular Reactive Forms
- **HTTP:** Angular HttpClient
- **External:** Mastercard SRC SDK

## Error Handling & Debugging

```typescript
// Service initialization errors
→ CheckoutStateService not initialized (step 100)
→ MasterCard SDK not loaded (iframe timeout)
→ Card encryption failed (invalid card data)
→ API communication errors (network issues)

// Logging
→ Enable console.log statements (development)
→ Check browser DevTools → Network tab for SDK loads
→ Inspect iframe communication in Network → XHR
```

## Performance Considerations

- **Lazy load SDK:** SDK loaded only when CartSummary mounts
- **Memoization:** Use OnPush change detection strategy
- **State subscriptions:** Unsubscribe from observables in ngOnDestroy
- **Iframe reuse:** Single iframe container for all flows
- **Production optimizations:** ng build --prod (minification, tree-shaking)

---

## Security Best Practices

✅ **Card Data Protection:**
- Only transmit encrypted card data to backend
- Never log card numbers
- Client-side encryption before transmission

✅ **Token Management:**
- Store recognition tokens in secure, httpOnly cookies
- Validate token expiration
- Refresh tokens as needed

✅ **HTTPS Enforcement:**
- All communication over HTTPS only
- Secure cookies enforced in production

✅ **CORS & CSP:**
- Configure Content Security Policy
- Whitelist Mastercard domains
- Implement CORS headers properly

✅ **API Security:**
- Validate all inputs server-side
- Implement rate limiting
- Use OAuth/authentication tokens

---
- Environment (sandbox/production)

## Security Notes

- Never expose API credentials in client-side code
- Use HTTPS for all API communications
- Implement proper CORS policies
- Validate all inputs server-side

## License

MIT
