import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { RouterLink } from '@angular/router';
import { VulnService, Vulnerability } from '../core/vuln.service';
import { NgFor, NgIf } from '@angular/common';
import { catchError } from 'rxjs';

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
    MatDialogModule,
    MatIconModule,
    MatDividerModule,
    RouterLink,
    NgFor,
    NgIf
  ],
  template: `
    <section class="hero-shell">
      <div class="hero-card">
        <div>
          <p class="eyebrow">VulnPulse Security Feed</p>
          <h2>Monitoramento inteligente, alertas em tempo real e contexto técnico.</h2>
          <p class="muted">
            Visualize o feed global, priorize KEV e acompanhe CVEs críticos com um layout limpo e
            focado em ação.
          </p>
        </div>
        <div class="hero-stats">
          <div class="stat-card">
            <span class="stat-label">Itens no feed</span>
            <strong>{{ stats.total }}</strong>
          </div>
          <div class="stat-card">
            <span class="stat-label">KEV ativos</span>
            <strong>{{ stats.kev }}</strong>
          </div>
          <div class="stat-card">
            <span class="stat-label">Críticos</span>
            <strong>{{ stats.critical }}</strong>
          </div>
        </div>
      </div>
    </section>

    <mat-card class="filter-card">
      <div class="filter-header">
        <div>
          <h3>Filtro inteligente</h3>
          <p class="muted">Refine por texto, severidade e KEV.</p>
        </div>
        <button mat-flat-button color="primary" (click)="load()">Atualizar feed</button>
      </div>
      <mat-divider></mat-divider>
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
      </form>
    </mat-card>

    <mat-card class="feed-table" *ngIf="vulnerabilities.length">
      <div class="table-header">
        <h3>Vulnerabilidades mais recentes</h3>
        <span class="muted">Atualizado há instantes</span>
      </div>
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
            <mat-chip class="severity-chip" [class.kev-chip]="vuln.kev">{{ vuln.severity || 'N/A' }}</mat-chip>
            <mat-chip class="kev-chip" *ngIf="vuln.kev">KEV</mat-chip>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let vuln">
            <button mat-icon-button (click)="openDetails(vuln)" aria-label="Detalhes">
              <mat-icon>visibility</mat-icon>
            </button>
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
      .hero-shell {
        margin-bottom: 24px;
      }
      .hero-card {
        display: grid;
        gap: 24px;
        padding: 28px;
        border-radius: 20px;
        background: linear-gradient(135deg, #0f172a, #1f2937);
        color: #f8fafc;
      }
      .hero-card h2 {
        margin: 8px 0 12px;
      }
      .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 12px;
        color: #94a3b8;
      }
      .hero-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 16px;
      }
      .stat-card {
        background: rgba(15, 23, 42, 0.6);
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 16px;
        padding: 16px;
        display: grid;
        gap: 6px;
      }
      .stat-card strong {
        font-size: 24px;
      }
      .stat-label {
        font-size: 12px;
        color: #cbd5f5;
      }
      .filter-card {
        margin-bottom: 24px;
        padding: 20px;
        border-radius: 18px;
      }
      .filter-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
      }
      .filters {
        margin-top: 16px;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 16px;
        align-items: center;
      }
      .feed-table {
        margin-top: 8px;
        border-radius: 18px;
        padding: 16px;
      }
      .table-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }
      .severity-chip {
        background: rgba(59, 130, 246, 0.15);
        color: #1e3a8a;
        margin-right: 8px;
      }
      .kev-chip {
        background: rgba(239, 68, 68, 0.15);
        color: #991b1b;
      }
      .muted {
        color: #6b7280;
      }
    `
  ]
})
export class FeedPageComponent implements OnInit {
  vulnerabilities: Vulnerability[] = [];
  displayedColumns = ['id', 'title', 'severity', 'actions'];
  total = 0;
  page = 0;
  size = 10;
  stats = {
    total: 0,
    kev: 0,
    critical: 0
  };

  filters = this.fb.group({
    query: [''],
    severity: [''],
    isKev: [null]
  });

  constructor(
    private fb: FormBuilder,
    private vulnService: VulnService,
    private dialog: MatDialog
  ) {}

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
      .pipe(catchError(() => this.vulnService.getMockFeed()))
      .subscribe((response) => {
        this.vulnerabilities = response.content;
        this.total = response.totalElements;
        this.stats = {
          total: response.totalElements,
          kev: response.content.filter((vuln) => vuln.kev).length,
          critical: response.content.filter((vuln) => (vuln.severity ?? '').toLowerCase() === 'critical').length
        };
      });
  }

  changePage(event: PageEvent) {
    this.page = event.pageIndex;
    this.size = event.pageSize;
    this.load();
  }

  openDetails(vuln: Vulnerability) {
    this.dialog.open(VulnDetailDialogComponent, {
      data: vuln,
      panelClass: 'vuln-dialog'
    });
  }
}

@Component({
  selector: 'app-vuln-detail-dialog',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatChipsModule, MatIconModule, MatDividerModule],
  template: `
    <div class="dialog-shell">
      <div class="dialog-header">
        <div>
          <p class="eyebrow">Detalhe rápido</p>
          <h3>{{ data.canonicalId }}</h3>
        </div>
        <button mat-icon-button (click)="close()" aria-label="Fechar">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      <mat-divider></mat-divider>
      <div class="dialog-body">
        <p class="title">{{ data.title }}</p>
        <p class="muted">{{ data.summary }}</p>
        <div class="dialog-chips">
          <mat-chip class="severity-chip">{{ data.severity || 'N/A' }}</mat-chip>
          <mat-chip class="kev-chip" *ngIf="data.kev">KEV</mat-chip>
        </div>
        <div class="dialog-meta">
          <span>Publicado: {{ data.publishedAt || 'N/A' }}</span>
        </div>
      </div>
      <div class="dialog-actions">
        <button mat-stroked-button color="primary" (click)="close()">Fechar</button>
      </div>
    </div>
  `,
  styles: [
    `
      .dialog-shell {
        padding: 8px;
        min-width: 320px;
      }
      .dialog-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .title {
        font-weight: 600;
        margin: 12px 0 8px;
      }
      .dialog-chips {
        display: flex;
        gap: 8px;
        margin: 12px 0;
      }
      .dialog-meta {
        color: #6b7280;
        font-size: 12px;
      }
      .dialog-actions {
        margin-top: 16px;
        display: flex;
        justify-content: flex-end;
      }
    `
  ]
})
export class VulnDetailDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<VulnDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Vulnerability
  ) {}

  close() {
    this.dialogRef.close();
  }
}
