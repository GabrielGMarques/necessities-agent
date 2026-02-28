import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../services/api.service';
import { Match } from '../../models/match.model';

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatExpansionModule,
    MatDividerModule,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Matched Opportunities</h2>
        <p>Client needs matched against your company's capabilities for sales outreach</p>
      </div>

      <!-- Filters -->
      <div class="actions-bar">
        <mat-form-field>
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="loadMatches()">
            <mat-option value="">All</mat-option>
            <mat-option value="new">New</mat-option>
            <mat-option value="reviewed">Reviewed</mat-option>
            <mat-option value="contacted">Contacted</mat-option>
            <mat-option value="in_progress">In Progress</mat-option>
            <mat-option value="closed">Closed</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Min Score (%)</mat-label>
          <input matInput type="number" [(ngModel)]="minScore" min="0" max="100" (change)="loadMatches()">
        </mat-form-field>

        <button mat-raised-button color="primary" (click)="runAllMatching()" [disabled]="matching">
          <mat-icon>sync</mat-icon> Run All Matching
        </button>

        <span class="total-count">{{ total }} matches</span>
      </div>

      <div *ngIf="loading" style="text-align: center; padding: 24px">
        <mat-spinner></mat-spinner>
      </div>

      <!-- Matches list -->
      <mat-accordion *ngIf="!loading">
        <mat-expansion-panel *ngFor="let match of matches" class="match-panel">
          <mat-expansion-panel-header>
            <mat-panel-title>
              <span class="score-badge" [ngClass]="getScoreClass(match.overallScore)">
                {{ (match.overallScore * 100) | number:'1.0-0' }}%
              </span>
              <span class="match-client">{{ match.client?.name || 'Unknown' }}</span>
            </mat-panel-title>
            <mat-panel-description>
              {{ match.clientNeed | slice:0:60 }}{{ match.clientNeed.length > 60 ? '...' : '' }}
              <mat-chip class="status-chip">{{ match.status }}</mat-chip>
            </mat-panel-description>
          </mat-expansion-panel-header>

          <div class="match-detail">
            <!-- Client info -->
            <div class="detail-section">
              <h4>Client</h4>
              <p><strong>{{ match.client?.name }}</strong> — {{ match.client?.industry || 'Unknown industry' }}</p>
              <p *ngIf="match.client?.description">{{ match.client?.description }}</p>
              <p *ngIf="match.client?.website"><a [href]="match.client?.website" target="_blank">{{ match.client?.website }}</a></p>
            </div>

            <mat-divider></mat-divider>

            <!-- Need -->
            <div class="detail-section">
              <h4>Client Need</h4>
              <p>{{ match.clientNeed }}</p>
            </div>

            <mat-divider></mat-divider>

            <!-- Matched capabilities -->
            <div class="detail-section">
              <h4>Matched Capabilities</h4>
              <div *ngFor="let mc of match.matchedCapabilities" class="matched-cap">
                <div class="cap-header">
                  <strong>{{ mc.capability?.name || 'Unknown' }}</strong>
                  <span class="score-badge small" [ngClass]="getScoreClass(mc.relevanceScore)">
                    {{ (mc.relevanceScore * 100) | number:'1.0-0' }}%
                  </span>
                </div>
                <p class="reasoning">{{ mc.reasoning }}</p>
              </div>
            </div>

            <mat-divider></mat-divider>

            <!-- Summary & action -->
            <div class="detail-section">
              <h4>Summary</h4>
              <p>{{ match.summary }}</p>
              <h4>Recommended Action</h4>
              <p class="recommended-action">{{ match.recommendedAction }}</p>
            </div>

            <mat-divider></mat-divider>

            <!-- Status management -->
            <div class="detail-section status-section">
              <mat-form-field>
                <mat-label>Status</mat-label>
                <mat-select [(ngModel)]="match.status" (selectionChange)="updateStatus(match)">
                  <mat-option value="new">New</mat-option>
                  <mat-option value="reviewed">Reviewed</mat-option>
                  <mat-option value="contacted">Contacted</mat-option>
                  <mat-option value="in_progress">In Progress</mat-option>
                  <mat-option value="closed">Closed</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field>
                <mat-label>Assigned To</mat-label>
                <input matInput [(ngModel)]="match.assignedTo" (blur)="updateAssignment(match)">
              </mat-form-field>

              <mat-form-field style="flex: 2">
                <mat-label>Notes</mat-label>
                <textarea matInput [(ngModel)]="match.notes" (blur)="updateNotes(match)" rows="2"></textarea>
              </mat-form-field>
            </div>
          </div>
        </mat-expansion-panel>
      </mat-accordion>

      <p *ngIf="!loading && matches.length === 0" class="empty-text">
        No matches found. Ingest capabilities and client data, then run matching.
      </p>
    </div>
  `,
  styles: [`
    .match-panel {
      margin-bottom: 8px;
    }
    .match-client {
      font-weight: 500;
      margin-left: 12px;
    }
    .status-chip {
      font-size: 11px;
      min-height: 24px;
      text-transform: capitalize;
    }
    .match-detail {
      padding: 8px 0;
    }
    .detail-section {
      padding: 16px 0;
    }
    .detail-section h4 {
      margin: 0 0 8px 0;
      color: #3f51b5;
      font-size: 14px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .matched-cap {
      padding: 8px 0;
      border-bottom: 1px solid #f5f5f5;
    }
    .matched-cap:last-child {
      border-bottom: none;
    }
    .cap-header {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .score-badge.small {
      font-size: 11px;
      padding: 2px 8px;
    }
    .reasoning {
      color: #555;
      font-size: 13px;
      margin: 4px 0 0 0;
    }
    .recommended-action {
      background: #e8eaf6;
      padding: 12px;
      border-radius: 8px;
      border-left: 4px solid #3f51b5;
    }
    .status-section {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .total-count {
      color: #666;
      font-size: 14px;
    }
    .empty-text {
      text-align: center;
      color: #999;
      font-style: italic;
      padding: 48px;
    }
  `],
})
export class MatchesComponent implements OnInit {
  matches: Match[] = [];
  total = 0;
  loading = true;
  matching = false;

  filterStatus = '';
  minScore: number | null = null;

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches(): void {
    this.loading = true;
    this.api.getMatches({
      status: this.filterStatus || undefined,
      minScore: this.minScore ? this.minScore / 100 : undefined,
    }).subscribe({
      next: (res) => {
        this.matches = res.data;
        this.total = res.total;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Failed to load matches', 'OK', { duration: 3000 });
      },
    });
  }

  runAllMatching(): void {
    this.matching = true;
    this.api.runAllMatching().subscribe({
      next: () => {
        this.snackBar.open('Matching completed!', 'OK', { duration: 3000 });
        this.matching = false;
        this.loadMatches();
      },
      error: () => {
        this.snackBar.open('Matching failed', 'OK', { duration: 3000 });
        this.matching = false;
      },
    });
  }

  updateStatus(match: Match): void {
    this.api.updateMatch(match._id, { status: match.status }).subscribe({
      next: () => this.snackBar.open('Status updated', 'OK', { duration: 2000 }),
    });
  }

  updateAssignment(match: Match): void {
    this.api.updateMatch(match._id, { assignedTo: match.assignedTo }).subscribe({
      next: () => this.snackBar.open('Assignment updated', 'OK', { duration: 2000 }),
    });
  }

  updateNotes(match: Match): void {
    this.api.updateMatch(match._id, { notes: match.notes }).subscribe({
      next: () => this.snackBar.open('Notes saved', 'OK', { duration: 2000 }),
    });
  }

  getScoreClass(score: number): string {
    if (score >= 0.7) return 'score-high';
    if (score >= 0.4) return 'score-medium';
    return 'score-low';
  }
}
