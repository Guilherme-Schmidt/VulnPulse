import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface WatchItem {
  id: number;
  type: 'CPE_PRODUCT' | 'OSS_PACKAGE';
  vendor?: string;
  product?: string;
  ecosystem?: string;
  packageName?: string;
}

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  constructor(private http: HttpClient) {}

  list() {
    return this.http.get<WatchItem[]>('/api/watchlist');
  }

  add(item: Partial<WatchItem>) {
    return this.http.post<WatchItem>('/api/watchlist', item);
  }

  remove(id: number) {
    return this.http.delete(`/api/watchlist/${id}`);
  }
}
