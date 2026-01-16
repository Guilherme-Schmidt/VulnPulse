import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { NgIf } from '@angular/common';
import { VulnService, Vulnerability } from '../core/vuln.service';

@Component({
  standalone: true,
  imports: [MatCardModule, NgIf],
  template: `
    <mat-card *ngIf="vuln">
      <h2>{{ vuln.canonicalId }}</h2>
      <h3>{{ vuln.title }}</h3>
      <p>{{ vuln.summary }}</p>
      <p><strong>Severidade:</strong> {{ vuln.severity || 'N/A' }}</p>
      <p><strong>KEV:</strong> {{ vuln.kev ? 'Sim' : 'Não' }}</p>
    </mat-card>
  `
})
export class VulnDetailPageComponent implements OnInit {
  vuln?: Vulnerability;

  constructor(private route: ActivatedRoute, private vulnService: VulnService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('canonicalId');
    if (id) {
      this.vulnService.getById(id).subscribe((response) => (this.vuln = response));
    }
  }
}
