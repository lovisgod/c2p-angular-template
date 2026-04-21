import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { AppComponent } from './app.component';
import { CartSummaryComponent } from './components/cart-summary/cart-summary.component';
import { ContactInfoComponent } from './components/contact-info/contact-info.component';
import { EnterPaymentDetailsComponent } from './components/enter-payment-details/enter-payment-details.component';
import { ReviewPaymentComponent } from './components/review-payment/review-payment.component';
import { CardListComponent } from './components/card-list/card-list.component';

@NgModule({
  declarations: [
    AppComponent,
    CartSummaryComponent,
    ContactInfoComponent,
    EnterPaymentDetailsComponent,
    ReviewPaymentComponent,
    CardListComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
