import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export interface Vulnerability {
  canonicalId: string;
  title: string;
  summary: string;
  severity?: string;
  kev: boolean;
  publishedAt?: string;
  modifiedAt?: string;
}

export interface VulnerabilityPage {
  content: Vulnerability[];
  totalElements: number;
}

@Injectable({ providedIn: 'root' })
export class VulnService {
  private readonly mockVulns: Vulnerability[] = [
    {
      canonicalId: 'CVE-2024-1987',
      title: 'Auth bypass in edge gateway',
      summary: 'Token validation fails for certain legacy JWT headers, enabling access bypass in edge deployments.',
      severity: 'CRITICAL',
      kev: true,
      publishedAt: '2024-04-18T08:00:00Z'
    },
    {
      canonicalId: 'CVE-2024-2211',
      title: 'Remote code execution in task runner',
      summary: 'Improper input sanitization in task runner pipelines enables RCE via crafted YAML steps.',
      severity: 'HIGH',
      kev: false,
      publishedAt: '2024-04-21T12:00:00Z'
    },
    {
      canonicalId: 'CVE-2024-2409',
      title: 'Privilege escalation in container runtime',
      summary: 'Namespace boundary checks can be bypassed by nested user namespaces in certain runtimes.',
      severity: 'HIGH',
      kev: true,
      publishedAt: '2024-04-28T10:30:00Z'
    },
    {
      canonicalId: 'CVE-2024-2655',
      title: 'SQL injection in reporting API',
      summary: 'Missing parameterized queries in advanced filters leads to SQL injection in report exports.',
      severity: 'MEDIUM',
      kev: false,
      publishedAt: '2024-05-03T14:10:00Z'
    },
    {
      canonicalId: 'CVE-2024-2790',
      title: 'XSS in admin console widgets',
      summary: 'Stored XSS via widget titles in admin console impacts privileged users.',
      severity: 'MEDIUM',
      kev: false,
      publishedAt: '2024-05-09T16:45:00Z'
    }
  ];

  constructor(private http: HttpClient) {}

  getFeed(params: Record<string, string | number | boolean | null | undefined>) {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<VulnerabilityPage>('/api/vulns', { params: httpParams });
  }

  getById(canonicalId: string) {
    return this.http.get<Vulnerability>(`/api/vulns/${canonicalId}`);
  }

  getMockFeed(): Observable<VulnerabilityPage> {
    return of({
      content: this.mockVulns,
      totalElements: this.mockVulns.length
    });
  }

  getMockById(canonicalId: string): Observable<Vulnerability> {
    const match = this.mockVulns.find((vuln) => vuln.canonicalId === canonicalId) ?? this.mockVulns[0];
    return of(match);
  }
}
