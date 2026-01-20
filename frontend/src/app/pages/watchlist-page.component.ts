import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { NgIf, NgFor } from '@angular/common';
import { WatchlistService, WatchItem } from '../core/watchlist.service';
import { catchError, of } from 'rxjs';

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
    MatChipsModule,
    NgIf,
    NgFor
  ],
  template: `
    <section class="watchlist-shell">
      <mat-card class="watchlist-hero">
        <div>
          <p class="eyebrow">Sua Watchlist</p>
          <h2>Itens monitorados com prioridade técnica.</h2>
          <p class="muted">Acompanhe produtos e pacotes críticos com alertas automáticos.</p>
        </div>
        <div class="watch-metrics">
          <div class="metric-card">
            <span class="metric-label">Itens ativos</span>
            <strong>{{ items.length }}</strong>
          </div>
          <div class="metric-card">
            <span class="metric-label">Tipo dominante</span>
            <strong>{{ dominantType }}</strong>
          </div>
        </div>
      </mat-card>

      <mat-card class="watchlist-form">
        <h3>Novo item</h3>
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
            <td mat-cell *matCellDef="let item">
              <mat-chip class="type-chip">{{ item.type }}</mat-chip>
            </td>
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
    </section>
  `,
  styles: [
    `
      .watchlist-shell {
        display: grid;
        gap: 24px;
      }
      .watchlist-hero {
        display: grid;
        gap: 16px;
        padding: 24px;
        border-radius: 20px;
        background: linear-gradient(135deg, #111827, #1f2937);
        color: #f9fafb;
      }
      .watch-metrics {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 16px;
      }
      .metric-card {
        background: rgba(17, 24, 39, 0.7);
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 16px;
        padding: 16px;
      }
      .metric-label {
        display: block;
        font-size: 12px;
        color: #cbd5f5;
        margin-bottom: 6px;
      }
      .watchlist-form {
        padding: 20px;
        border-radius: 18px;
      }
      .watch-form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 16px;
        align-items: center;
      }
      .watch-table {
        margin-top: 8px;
        border-radius: 18px;
        padding: 16px;
      }
      .type-chip {
        background: rgba(99, 102, 241, 0.15);
        color: #312e81;
      }
      .muted {
        color: #6b7280;
      }
      .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 12px;
        color: #94a3b8;
      }
    `
  ]
})
export class WatchlistPageComponent implements OnInit {
  items: WatchItem[] = [];
  columns = ['type', 'target', 'actions'];
  dominantType = 'CPE_PRODUCT';
  private localId = 1000;
  private readonly mockItems: WatchItem[] = [
    { id: 1, type: 'CPE_PRODUCT', vendor: 'apache', product: 'httpd' },
    { id: 2, type: 'OSS_PACKAGE', ecosystem: 'npm', packageName: 'axios' },
    { id: 3, type: 'CPE_PRODUCT', vendor: 'nginx', product: 'nginx' }
  ];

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
    this.watchlistService
      .list()
      .pipe(catchError(() => of(this.mockItems)))
      .subscribe((items) => {
        this.items = items;
        this.dominantType = this.items.filter((item) => item.type === 'OSS_PACKAGE').length >
          this.items.filter((item) => item.type === 'CPE_PRODUCT').length
          ? 'OSS_PACKAGE'
          : 'CPE_PRODUCT';
      });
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
    this.watchlistService
      .add(payload)
      .pipe(catchError(() => {
        const created = { id: this.localId++, ...payload } as WatchItem;
        this.items = [...this.items, created];
        return of(created);
      }))
      .subscribe(() => {
        this.form.patchValue({ vendor: '', product: '', ecosystem: '', packageName: '' });
        this.load();
      });
  }

  remove(item: WatchItem) {
    this.watchlistService
      .remove(item.id)
      .pipe(catchError(() => {
        this.items = this.items.filter((entry) => entry.id !== item.id);
        return of(null);
      }))
      .subscribe(() => this.load());
  }
}
