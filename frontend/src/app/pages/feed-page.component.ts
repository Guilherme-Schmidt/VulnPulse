import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { RouterLink } from '@angular/router';
import { VulnService, Vulnerability } from '../core/vuln.service';
import { NgFor, NgIf } from '@angular/common';

@Component({
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatButtonModule,
    MatTableModule,
    MatPaginatorModule,
    RouterLink,
    NgFor,
    NgIf
  ],
  template: `
    <mat-card>
      <h2>Feed global</h2>
      <form [formGroup]="filters" class="filters">
        <mat-form-field appearance="outline">
          <mat-label>Busca</mat-label>
          <input matInput formControlName="query" placeholder="CVE, produto, vendor">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Severidade</mat-label>
          <mat-select formControlName="severity">
            <mat-option value="">Todas</mat-option>
            <mat-option value="critical">Crítica</mat-option>
            <mat-option value="high">Alta</mat-option>
            <mat-option value="medium">Média</mat-option>
            <mat-option value="low">Baixa</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>KEV</mat-label>
          <mat-select formControlName="isKev">
            <mat-option [value]="null">Todas</mat-option>
            <mat-option [value]="true">Somente KEV</mat-option>
            <mat-option [value]="false">Não KEV</mat-option>
          </mat-select>
        </mat-form-field>
        <button mat-raised-button color="primary" (click)="load()">Filtrar</button>
      </form>
    </mat-card>

    <mat-card class="feed-table" *ngIf="vulnerabilities.length">
      <table mat-table [dataSource]="vulnerabilities">
        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef>ID</th>
          <td mat-cell *matCellDef="let vuln">
            <a [routerLink]="['/vuln', vuln.canonicalId]">{{ vuln.canonicalId }}</a>
          </td>
        </ng-container>
        <ng-container matColumnDef="title">
          <th mat-header-cell *matHeaderCellDef>Título</th>
          <td mat-cell *matCellDef="let vuln">{{ vuln.title }}</td>
        </ng-container>
        <ng-container matColumnDef="severity">
          <th mat-header-cell *matHeaderCellDef>Severidade</th>
          <td mat-cell *matCellDef="let vuln">
            <mat-chip color="warn" *ngIf="vuln.severity">{{ vuln.severity }}</mat-chip>
            <mat-chip color="primary" *ngIf="vuln.kev">KEV</mat-chip>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>
      <mat-paginator [length]="total" [pageSize]="size" (page)="changePage($event)"></mat-paginator>
    </mat-card>
  `,
  styles: [
    `
      .filters {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 16px;
        align-items: center;
      }
      .feed-table {
        margin-top: 24px;
      }
    `
  ]
})
export class FeedPageComponent implements OnInit {
  vulnerabilities: Vulnerability[] = [];
  displayedColumns = ['id', 'title', 'severity'];
  total = 0;
  page = 0;
  size = 10;

  filters = this.fb.group({
    query: [''],
    severity: [''],
    isKev: [null]
  });

  constructor(private fb: FormBuilder, private vulnService: VulnService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    const { query, severity, isKev } = this.filters.getRawValue();
    this.vulnService.getFeed({
      query: query ?? '',
      severity: severity ?? '',
      isKev: isKev ?? null,
      page: this.page,
      size: this.size
    })
      .subscribe((response) => {
        this.vulnerabilities = response.content;
        this.total = response.totalElements;
      });
  }

  changePage(event: PageEvent) {
    this.page = event.pageIndex;
    this.size = event.pageSize;
    this.load();
  }
}
