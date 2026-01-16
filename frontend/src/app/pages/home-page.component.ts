import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [MatButtonModule, RouterLink],
  template: `
    <section class="hero">
      <h1>VulnPulse</h1>
      <p>Monitore vulnerabilidades críticas, mantenha sua watchlist atualizada e receba alertas.</p>
      <div>
        <a mat-raised-button color="primary" routerLink="/feed">Ver feed</a>
        <a mat-stroked-button color="primary" routerLink="/register">Criar conta</a>
      </div>
    </section>
  `
})
export class HomePageComponent {}
