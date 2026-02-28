import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatBadgeModule } from '@angular/material/badge';
import { ApiService } from '../../services/api.service';
import { Client } from '../../models/client.model';

@Component({
  selector: 'app-clients',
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
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatBadgeModule,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Potential Clients</h2>
        <p>Organizations with identified IT needs that may match your capabilities</p>
      </div>

      <!-- Ingest controls -->
      <mat-card style="margin-bottom: 24px">
        <mat-card-header>
          <mat-card-title>Ingest Client Source</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="ingest-actions">
            <button mat-raised-button (click)="fileInput.click()" [disabled]="ingesting">
              <mat-icon>upload_file</mat-icon> Upload File
            </button>
            <input #fileInput type="file" hidden accept=".pdf,.doc,.docx,.xlsx,.xls" (change)="onFileSelected($event)">

            <mat-form-field style="flex: 1">
              <mat-label>URL (website, SharePoint, etc.)</mat-label>
              <input matInput [(ngModel)]="ingestUrl" placeholder="https://...">
            </mat-form-field>
            <button mat-raised-button color="primary" (click)="ingestFromUrl()" [disabled]="ingesting || !ingestUrl">
              <mat-icon>language</mat-icon> Ingest URL
            </button>

            <mat-progress-spinner *ngIf="ingesting" mode="indeterminate" diameter="24"></mat-progress-spinner>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Filters -->
      <div class="actions-bar">
        <mat-form-field style="flex: 1">
          <mat-label>Search clients</mat-label>
          <input matInput [(ngModel)]="searchTerm" (keyup.enter)="loadClients()" placeholder="Company name, industry...">
        </mat-form-field>
        <button mat-raised-button (click)="loadClients()">
          <mat-icon>search</mat-icon> Search
        </button>
        <button mat-raised-button color="accent" (click)="runMatching()" [disabled]="matchRunning">
          <mat-icon>compare_arrows</mat-icon> Run Matching
        </button>
        <span class="total-count">{{ total }} clients</span>
      </div>

      <div *ngIf="loading" style="text-align: center; padding: 24px">
        <mat-spinner></mat-spinner>
      </div>

      <div class="card-grid" *ngIf="!loading">
        <mat-card *ngFor="let client of clients">
          <mat-card-header>
            <mat-icon mat-card-avatar>business</mat-icon>
            <mat-card-title>{{ client.name }}</mat-card-title>
            <mat-card-subtitle>
              {{ client.industry || 'Unknown Industry' }}
              <span *ngIf="client.website"> · {{ client.website }}</span>
            </mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p *ngIf="client.description">{{ client.description }}</p>

            <h4 [matBadge]="client.needs?.length || 0" matBadgeOverlap="false">Identified Needs</h4>
            <div class="needs-list">
              <div *ngFor="let need of client.needs" class="need-item">
                <span class="priority-dot" [ngClass]="'priority-' + need.priority"></span>
                <div>
                  <strong>{{ need.need }}</strong>
                  <p class="need-context" *ngIf="need.context">{{ need.context }}</p>
                </div>
              </div>
            </div>

            <div *ngIf="client.contactInfo?.email || client.contactInfo?.phone" class="contact-info">
              <mat-icon class="small-icon">contact_mail</mat-icon>
              <span *ngIf="client.contactInfo?.email">{{ client.contactInfo.email }}</span>
              <span *ngIf="client.contactInfo?.phone"> · {{ client.contactInfo.phone }}</span>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button color="primary" (click)="runMatchingForClient(client._id)">
              <mat-icon>compare_arrows</mat-icon> Match
            </button>
            <button mat-button color="warn" (click)="deleteClient(client._id)">
              <mat-icon>delete</mat-icon> Delete
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <p *ngIf="!loading && clients.length === 0" class="empty-text">
        No clients found. Ingest client data to get started.
      </p>
    </div>
  `,
  styles: [`
    .ingest-actions {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }
    .total-count {
      color: #666;
      font-size: 14px;
    }
    .needs-list {
      margin: 8px 0;
    }
    .need-item {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }
    .need-item:last-child {
      border-bottom: none;
    }
    .priority-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-top: 6px;
      flex-shrink: 0;
    }
    .priority-high { background: #c62828; }
    .priority-medium { background: #f57c00; }
    .priority-low { background: #2e7d32; }
    .need-context {
      color: #666;
      font-size: 13px;
      margin: 4px 0 0 0;
    }
    .contact-info {
      margin-top: 12px;
      color: #888;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .small-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    .empty-text {
      text-align: center;
      color: #999;
      font-style: italic;
      padding: 48px;
    }
  `],
})
export class ClientsComponent implements OnInit {
  clients: Client[] = [];
  total = 0;
  loading = true;
  ingesting = false;
  matchRunning = false;

  searchTerm = '';
  ingestUrl = '';

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.loading = true;
    this.api.getClients({
      search: this.searchTerm || undefined,
    }).subscribe({
      next: (res) => {
        this.clients = res.data;
        this.total = res.total;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Failed to load clients', 'OK', { duration: 3000 });
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.ingesting = true;
    this.api.ingestClientFile(input.files[0]).subscribe({
      next: () => {
        this.snackBar.open('File ingested successfully', 'OK', { duration: 3000 });
        this.ingesting = false;
        this.loadClients();
      },
      error: (err) => {
        this.snackBar.open(`Ingestion failed: ${err.error?.error || 'Unknown error'}`, 'OK', { duration: 5000 });
        this.ingesting = false;
      },
    });
  }

  ingestFromUrl(): void {
    this.ingesting = true;
    this.api.ingestClientUrl(this.ingestUrl).subscribe({
      next: () => {
        this.snackBar.open('URL ingested successfully', 'OK', { duration: 3000 });
        this.ingesting = false;
        this.ingestUrl = '';
        this.loadClients();
      },
      error: (err) => {
        this.snackBar.open(`Ingestion failed: ${err.error?.error || 'Unknown error'}`, 'OK', { duration: 5000 });
        this.ingesting = false;
      },
    });
  }

  runMatching(): void {
    this.matchRunning = true;
    this.api.runAllMatching().subscribe({
      next: () => {
        this.snackBar.open('Matching completed! Check the Matches tab.', 'OK', { duration: 5000 });
        this.matchRunning = false;
      },
      error: () => {
        this.snackBar.open('Matching failed', 'OK', { duration: 3000 });
        this.matchRunning = false;
      },
    });
  }

  runMatchingForClient(clientId: string): void {
    this.api.runMatching(clientId).subscribe({
      next: () => {
        this.snackBar.open('Matching completed for this client!', 'OK', { duration: 3000 });
      },
      error: () => {
        this.snackBar.open('Matching failed', 'OK', { duration: 3000 });
      },
    });
  }

  deleteClient(id: string): void {
    this.api.deleteClient(id).subscribe({
      next: () => {
        this.snackBar.open('Client deleted', 'OK', { duration: 3000 });
        this.loadClients();
      },
    });
  }
}
