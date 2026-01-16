import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

interface AuthResponse {
  accessToken: string;
  tokenType: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'vulnpulse_access';
  readonly isAuthenticated = signal<boolean>(!!localStorage.getItem(this.tokenKey));

  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).pipe(
      tap((response) => this.storeToken(response.accessToken))
    );
  }

  register(email: string, password: string) {
    return this.http.post<AuthResponse>('/api/auth/register', { email, password }).pipe(
      tap((response) => this.storeToken(response.accessToken))
    );
  }

  logout() {
    return this.http.post('/api/auth/logout', {}).pipe(
      tap(() => this.clearToken())
    );
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private storeToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
    this.isAuthenticated.set(true);
  }

  private clearToken() {
    localStorage.removeItem(this.tokenKey);
    this.isAuthenticated.set(false);
  }
}
