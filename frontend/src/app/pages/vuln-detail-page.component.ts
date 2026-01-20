import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { VulnService, Vulnerability } from '../core/vuln.service';
import { catchError } from 'rxjs';

@Component({
  standalone: true,
  imports: [MatCardModule, MatChipsModule, MatButtonModule, NgIf, RouterLink],
  template: `
    <mat-card class="detail-card" *ngIf="vuln">
      <div class="detail-header">
        <div>
          <p class="eyebrow">Detalhe de vulnerabilidade</p>
          <h2>{{ vuln.canonicalId }}</h2>
          <h3>{{ vuln.title }}</h3>
        </div>
        <div class="detail-chips">
          <mat-chip class="severity-chip">{{ vuln.severity || 'N/A' }}</mat-chip>
          <mat-chip class="kev-chip" *ngIf="vuln.kev">KEV</mat-chip>
        </div>
      </div>
      <p class="summary">{{ vuln.summary }}</p>
      <div class="detail-meta">
        <div>
          <span class="label">Publicado</span>
          <span>{{ vuln.publishedAt || 'N/A' }}</span>
        </div>
        <div>
          <span class="label">Atualizado</span>
          <span>{{ vuln.modifiedAt || 'N/A' }}</span>
        </div>
      </div>
      <button mat-stroked-button color="primary" routerLink="/feed">Voltar ao feed</button>
    </mat-card>
  `,
  styles: [
    `
      .detail-card {
        padding: 24px;
        border-radius: 18px;
      }
      .detail-header {
        display: flex;
        justify-content: space-between;
        gap: 24px;
        flex-wrap: wrap;
      }
      .detail-chips {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .summary {
        margin: 16px 0;
        color: #374151;
      }
      .detail-meta {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 12px;
        margin-bottom: 16px;
      }
      .label {
        display: block;
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        color: #6b7280;
      }
      .severity-chip {
        background: rgba(59, 130, 246, 0.15);
        color: #1e3a8a;
      }
      .kev-chip {
        background: rgba(239, 68, 68, 0.15);
        color: #991b1b;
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
export class VulnDetailPageComponent implements OnInit {
  vuln?: Vulnerability;

  constructor(private route: ActivatedRoute, private vulnService: VulnService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('canonicalId');
    if (id) {
      this.vulnService
        .getById(id)
        .pipe(catchError(() => this.vulnService.getMockById(id)))
        .subscribe((response) => (this.vuln = response));
    }
  }
}
