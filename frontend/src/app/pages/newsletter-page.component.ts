import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { NewsletterService } from '../core/newsletter.service';

@Component({
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  template: `
    <mat-card>
      <h2>Newsletter</h2>
      <form [formGroup]="subscribeForm" (ngSubmit)="subscribe()" class="newsletter-form">
        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Frequência</mat-label>
          <mat-select formControlName="frequency">
            <mat-option value="DAILY">Diária</mat-option>
            <mat-option value="WEEKLY">Semanal</mat-option>
          </mat-select>
        </mat-form-field>
        <button mat-raised-button color="primary" type="submit">Inscrever</button>
      </form>

      <form [formGroup]="unsubscribeForm" (ngSubmit)="unsubscribe()" class="newsletter-form">
        <mat-form-field appearance="outline">
          <mat-label>Email para remover</mat-label>
          <input matInput formControlName="email" />
        </mat-form-field>
        <button mat-stroked-button color="warn" type="submit">Cancelar inscrição</button>
      </form>
    </mat-card>
  `,
  styles: [
    `
      .newsletter-form {
        display: flex;
        gap: 16px;
        align-items: center;
        flex-wrap: wrap;
        margin-top: 16px;
      }
    `
  ]
})
export class NewsletterPageComponent {
  subscribeForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    frequency: ['WEEKLY']
  });

  unsubscribeForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  constructor(private fb: FormBuilder, private newsletterService: NewsletterService) {}

  subscribe() {
    if (this.subscribeForm.invalid) {
      return;
    }
    const { email, frequency } = this.subscribeForm.value;
    this.newsletterService.subscribe(email!, frequency!).subscribe();
  }

  unsubscribe() {
    if (this.unsubscribeForm.invalid) {
      return;
    }
    const { email } = this.unsubscribeForm.value;
    this.newsletterService.unsubscribe(email!).subscribe();
  }
}
