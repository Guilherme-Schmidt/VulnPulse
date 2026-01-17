import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe, NgIf } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, MatToolbarModule, MatButtonModule, NgIf, AsyncPipe],
  template: `
    <mat-toolbar class="navbar">
      <span class="brand" routerLink="/">VulnPulse</span>
      <span class="spacer"></span>
      <a mat-button routerLink="/feed">Feed</a>
      <a mat-button routerLink="/watchlist" *ngIf="authService.isAuthenticated()">Watchlist</a>
      <a mat-button routerLink="/newsletter">Newsletter</a>
      <a mat-button routerLink="/login" *ngIf="!authService.isAuthenticated()">Login</a>
      <a mat-button routerLink="/register" *ngIf="!authService.isAuthenticated()">Register</a>
      <button mat-button (click)="logout()" *ngIf="authService.isAuthenticated()">Logout</button>
    </mat-toolbar>
  `,
  styles: [
    `
      .navbar {
        background: #0f172a;
        color: #f8fafc;
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
      }
      .brand {
        font-weight: 600;
        cursor: pointer;
      }
      .spacer {
        flex: 1 1 auto;
      }
    `
  ]
})
export class NavbarComponent {
  constructor(public authService: AuthService) {}

  logout() {
    this.authService.logout().subscribe();
  }
}
