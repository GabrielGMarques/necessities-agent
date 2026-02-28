import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../services/api.service';
import { CapabilityStats } from '../../models/capability.model';
import { ClientStats } from '../../models/client.model';
import { MatchStats } from '../../models/match.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Dashboard</h2>
        <p>Overview of capabilities, clients, and matched opportunities</p>
      </div>

      <div *ngIf="loading" style="text-align: center; padding: 48px">
        <mat-spinner></mat-spinner>
      </div>

      <ng-container *ngIf="!loading">
        <!-- Stats overview -->
        <div class="stat-grid">
          <mat-card class="stat-card">
            <div class="stat-value">{{ capStats?.total || 0 }}</div>
            <div class="stat-label">Capabilities</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ clientStats?.total || 0 }}</div>
            <div class="stat-label">Potential Clients</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ clientStats?.totalNeeds || 0 }}</div>
            <div class="stat-label">Identified Needs</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ matchStats?.total || 0 }}</div>
            <div class="stat-label">Matches Found</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ (matchStats?.averageScore || 0) | number:'1.0-0' }}%</div>
            <div class="stat-label">Avg Match Score</div>
          </mat-card>
        </div>

        <!-- Category breakdowns -->
        <div class="card-grid" style="margin-bottom: 24px">
          <mat-card>
            <mat-card-header>
              <mat-icon mat-card-avatar>build</mat-icon>
              <mat-card-title>Capabilities by Category</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="breakdown-list" *ngIf="capStats?.byCategory?.length; else noData">
                <div *ngFor="let cat of capStats!.byCategory" class="breakdown-item">
                  <span class="breakdown-label">{{ cat._id || 'Uncategorized' }}</span>
                  <span class="breakdown-count">{{ cat.count }}</span>
                </div>
              </div>
              <ng-template #noData><p class="empty-text">No capabilities ingested yet</p></ng-template>
            </mat-card-content>
            <mat-card-actions>
              <a mat-button routerLink="/capabilities">View All</a>
            </mat-card-actions>
          </mat-card>

          <mat-card>
            <mat-card-header>
              <mat-icon mat-card-avatar>business</mat-icon>
              <mat-card-title>Clients by Industry</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="breakdown-list" *ngIf="clientStats?.byIndustry?.length; else noClients">
                <div *ngFor="let ind of clientStats!.byIndustry" class="breakdown-item">
                  <span class="breakdown-label">{{ ind._id || 'Unknown' }}</span>
                  <span class="breakdown-count">{{ ind.count }}</span>
                </div>
              </div>
              <ng-template #noClients><p class="empty-text">No clients ingested yet</p></ng-template>
            </mat-card-content>
            <mat-card-actions>
              <a mat-button routerLink="/clients">View All</a>
            </mat-card-actions>
          </mat-card>

          <mat-card>
            <mat-card-header>
              <mat-icon mat-card-avatar>compare_arrows</mat-icon>
              <mat-card-title>Match Pipeline Status</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="breakdown-list" *ngIf="matchStats?.byStatus?.length; else noMatches">
                <div *ngFor="let s of matchStats!.byStatus" class="breakdown-item">
                  <span class="breakdown-label">{{ s._id }}</span>
                  <span class="breakdown-count">{{ s.count }} (avg: {{ (s.avgScore * 100) | number:'1.0-0' }}%)</span>
                </div>
              </div>
              <ng-template #noMatches><p class="empty-text">No matches generated yet</p></ng-template>
            </mat-card-content>
            <mat-card-actions>
              <a mat-button routerLink="/matches">View All</a>
            </mat-card-actions>
          </mat-card>
        </div>

        <!-- Top matches -->
        <h3 *ngIf="matchStats?.topMatches?.length">Top Opportunities</h3>
        <div class="card-grid" *ngIf="matchStats?.topMatches?.length">
          <mat-card *ngFor="let match of matchStats!.topMatches">
            <mat-card-header>
              <mat-card-title>{{ match.client?.name || 'Unknown Client' }}</mat-card-title>
              <mat-card-subtitle>{{ match.clientNeed }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <span class="score-badge" [ngClass]="getScoreClass(match.overallScore)">
                {{ (match.overallScore * 100) | number:'1.0-0' }}% match
              </span>
              <p style="margin-top: 12px">{{ match.summary }}</p>
            </mat-card-content>
            <mat-card-actions>
              <a mat-button routerLink="/matches">Details</a>
            </mat-card-actions>
          </mat-card>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .breakdown-list {
      margin-top: 8px;
    }
    .breakdown-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #eee;
    }
    .breakdown-item:last-child {
      border-bottom: none;
    }
    .breakdown-label {
      text-transform: capitalize;
      font-weight: 500;
    }
    .breakdown-count {
      color: #666;
    }
    .empty-text {
      color: #999;
      font-style: italic;
      text-align: center;
      padding: 16px 0;
    }
  `],
})
export class DashboardComponent implements OnInit {
  capStats: CapabilityStats | null = null;
  clientStats: ClientStats | null = null;
  matchStats: MatchStats | null = null;
  loading = true;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    Promise.all([
      this.api.getCapabilityStats().toPromise().then(s => this.capStats = s ?? null),
      this.api.getClientStats().toPromise().then(s => this.clientStats = s ?? null),
      this.api.getMatchStats().toPromise().then(s => this.matchStats = s ?? null),
    ]).finally(() => this.loading = false);
  }

  getScoreClass(score: number): string {
    if (score >= 0.7) return 'score-high';
    if (score >= 0.4) return 'score-medium';
    return 'score-low';
  }
}
