import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class NewsletterService {
  constructor(private http: HttpClient) {}

  subscribe(email: string, frequency: string) {
    return this.http.post('/api/newsletter/subscribe', { email, frequency });
  }

  unsubscribe(email: string) {
    return this.http.post('/api/newsletter/unsubscribe', { email });
  }
}
