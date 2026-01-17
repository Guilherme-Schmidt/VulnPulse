import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { NgIf, NgFor } from '@angular/common';
import { WatchlistService, WatchItem } from '../core/watchlist.service';

@Component({
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatTableModule,
    NgIf,
    NgFor
  ],
  template: `
    <mat-card>
      <h2>Watchlist</h2>
      <form [formGroup]="form" (ngSubmit)="add()" class="watch-form">
        <mat-form-field appearance="outline">
          <mat-label>Tipo</mat-label>
          <mat-select formControlName="type">
            <mat-option value="CPE_PRODUCT">CPE Product</mat-option>
            <mat-option value="OSS_PACKAGE">OSS Package</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" *ngIf="form.value.type === 'CPE_PRODUCT'">
          <mat-label>Vendor</mat-label>
          <input matInput formControlName="vendor" />
        </mat-form-field>
        <mat-form-field appearance="outline" *ngIf="form.value.type === 'CPE_PRODUCT'">
          <mat-label>Produto</mat-label>
          <input matInput formControlName="product" />
        </mat-form-field>
        <mat-form-field appearance="outline" *ngIf="form.value.type === 'OSS_PACKAGE'">
          <mat-label>Ecosystem</mat-label>
          <input matInput formControlName="ecosystem" />
        </mat-form-field>
        <mat-form-field appearance="outline" *ngIf="form.value.type === 'OSS_PACKAGE'">
          <mat-label>Package</mat-label>
          <input matInput formControlName="packageName" />
        </mat-form-field>
        <button mat-raised-button color="primary" type="submit">Adicionar</button>
      </form>
    </mat-card>

    <mat-card *ngIf="items.length" class="watch-table">
      <table mat-table [dataSource]="items">
        <ng-container matColumnDef="type">
          <th mat-header-cell *matHeaderCellDef>Tipo</th>
          <td mat-cell *matCellDef="let item">{{ item.type }}</td>
        </ng-container>
        <ng-container matColumnDef="target">
          <th mat-header-cell *matHeaderCellDef>Target</th>
          <td mat-cell *matCellDef="let item">
            {{ item.vendor }} {{ item.product }} {{ item.ecosystem }} {{ item.packageName }}
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let item">
            <button mat-button color="warn" (click)="remove(item)">Remover</button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let row; columns: columns;"></tr>
      </table>
    </mat-card>
  `,
  styles: [
    `
      .watch-form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 16px;
        align-items: center;
      }
      .watch-table {
        margin-top: 24px;
      }
    `
  ]
})
export class WatchlistPageComponent implements OnInit {
  items: WatchItem[] = [];
  columns = ['type', 'target', 'actions'];

  form = this.fb.group({
    type: ['CPE_PRODUCT', Validators.required],
    vendor: [''],
    product: [''],
    ecosystem: [''],
    packageName: ['']
  });

  constructor(private fb: FormBuilder, private watchlistService: WatchlistService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.watchlistService.list().subscribe((items) => (this.items = items));
  }

  add() {
    if (this.form.invalid) {
      return;
    }
    const payload = {
      type: this.form.value.type ?? 'CPE_PRODUCT',
      vendor: this.form.value.vendor ?? '',
      product: this.form.value.product ?? '',
      ecosystem: this.form.value.ecosystem ?? '',
      packageName: this.form.value.packageName ?? ''
    };
    this.watchlistService.add(payload).subscribe(() => {
      this.form.patchValue({ vendor: '', product: '', ecosystem: '', packageName: '' });
      this.load();
    });
  }

  remove(item: WatchItem) {
    this.watchlistService.remove(item.id).subscribe(() => this.load());
  }
}
