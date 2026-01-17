import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface Vulnerability {
  canonicalId: string;
  title: string;
  summary: string;
  severity?: string;
  kev: boolean;
  publishedAt?: string;
  modifiedAt?: string;
}

@Injectable({ providedIn: 'root' })
export class VulnService {
  constructor(private http: HttpClient) {}

  getFeed(params: Record<string, string | number | boolean | null | undefined>) {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<any>('/api/vulns', { params: httpParams });
  }

  getById(canonicalId: string) {
    return this.http.get<Vulnerability>(`/api/vulns/${canonicalId}`);
  }
}
