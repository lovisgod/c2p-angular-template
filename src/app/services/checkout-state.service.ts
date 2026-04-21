import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CheckoutStateService {
  private currentStepSubject = new BehaviorSubject<number>(1);
  private customerDetailsSubject = new BehaviorSubject<any>({});
  private checkoutDataSubject = new BehaviorSubject<any>(null);
  private paymentResultSubject = new BehaviorSubject<any>(null);

  currentStep$: Observable<number> = this.currentStepSubject.asObservable();
  customerDetails$: Observable<any> = this.customerDetailsSubject.asObservable();
  checkoutData$: Observable<any> = this.checkoutDataSubject.asObservable();
  paymentResult$: Observable<any> = this.paymentResultSubject.asObservable();

  constructor() { }

  setCurrentStep(step: number): void {
    this.currentStepSubject.next(step);
  }

  getCurrentStep(): number {
    return this.currentStepSubject.value;
  }

  setCustomerDetails(details: any): void {
    this.customerDetailsSubject.next(details);
  }

  getCustomerDetails(): any {
    return this.customerDetailsSubject.value;
  }

  setCheckoutData(data: any): void {
    this.checkoutDataSubject.next(data);
  }

  getCheckoutData(): any {
    return this.checkoutDataSubject.value;
  }

  setPaymentResult(result: any): void {
    this.paymentResultSubject.next(result);
  }

  getPaymentResult(): any {
    return this.paymentResultSubject.value;
  }
}
