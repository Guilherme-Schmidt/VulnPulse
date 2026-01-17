import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [MatButtonModule, MatCardModule, MatIconModule, RouterLink],
  template: `
    <section class="landing-hero">
      <div class="hero-content">
        <p class="eyebrow">Security Intelligence Platform</p>
        <h1>VulnPulse</h1>
        <p class="muted">
          Monitoramento contínuo de vulnerabilidades, alertas inteligentes e newsletters com insights
          prontos para decisão.
        </p>
        <div class="hero-actions">
          <a mat-raised-button color="primary" routerLink="/feed">Explorar feed</a>
          <a mat-stroked-button color="primary" routerLink="/register">Criar conta</a>
        </div>
      </div>
      <div class="hero-grid">
        <mat-card class="hero-tile">
          <mat-icon>security</mat-icon>
          <h3>Feed global</h3>
          <p>Priorize KEV e CVEs críticos com filtros inteligentes.</p>
        </mat-card>
        <mat-card class="hero-tile">
          <mat-icon>track_changes</mat-icon>
          <h3>Watchlist</h3>
          <p>Monitore produtos e pacotes com notificações automáticas.</p>
        </mat-card>
        <mat-card class="hero-tile">
          <mat-icon>mark_email_read</mat-icon>
          <h3>Newsletter</h3>
          <p>Receba um digest semanal com o que realmente importa.</p>
        </mat-card>
      </div>
    </section>
  `,
  styles: [
    `
      .landing-hero {
        display: grid;
        gap: 32px;
      }
      .hero-content {
        padding: 32px;
        border-radius: 20px;
        background: linear-gradient(135deg, #0f172a, #111827);
        color: #f9fafb;
      }
      .hero-actions {
        display: flex;
        gap: 12px;
        margin-top: 16px;
        flex-wrap: wrap;
      }
      .hero-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
      }
      .hero-tile {
        padding: 20px;
        border-radius: 16px;
        display: grid;
        gap: 8px;
        align-items: start;
      }
      mat-icon {
        color: #2563eb;
      }
      .eyebrow {
        text-transform: uppercase;
        letter-spacing: 0.18em;
        font-size: 12px;
        color: #94a3b8;
      }
      .muted {
        color: #9ca3af;
      }
    `
  ]
})
export class HomePageComponent {}
