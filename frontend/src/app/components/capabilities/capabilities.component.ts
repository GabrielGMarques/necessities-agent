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
import { MatDialogModule } from '@angular/material/dialog';
import { ApiService } from '../../services/api.service';
import { Capability } from '../../models/capability.model';

@Component({
  selector: 'app-capabilities',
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
    MatDialogModule,
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h2>Capabilities</h2>
        <p>Services, products, and technologies your company offers</p>
      </div>

      <!-- Ingest controls -->
      <mat-card style="margin-bottom: 24px">
        <mat-card-header>
          <mat-card-title>Ingest New Source</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="ingest-form">
            <mat-form-field>
              <mat-label>Company Name</mat-label>
              <input matInput [(ngModel)]="companyName" placeholder="Your company name">
            </mat-form-field>

            <div class="ingest-actions">
              <button mat-raised-button (click)="fileInput.click()" [disabled]="ingesting">
                <mat-icon>upload_file</mat-icon> Upload File
              </button>
              <input #fileInput type="file" hidden accept=".pdf,.doc,.docx,.xlsx,.xls" (change)="onFileSelected($event, 'capability')">

              <mat-form-field style="flex: 1">
                <mat-label>URL (website or SharePoint)</mat-label>
                <input matInput [(ngModel)]="ingestUrl" placeholder="https://...">
              </mat-form-field>
              <button mat-raised-button color="primary" (click)="ingestFromUrl()" [disabled]="ingesting || !ingestUrl">
                <mat-icon>language</mat-icon> Ingest URL
              </button>
            </div>

            <mat-progress-spinner *ngIf="ingesting" mode="indeterminate" diameter="24"></mat-progress-spinner>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Filters -->
      <div class="actions-bar">
        <mat-form-field>
          <mat-label>Category</mat-label>
          <mat-select [(ngModel)]="filterCategory" (selectionChange)="loadCapabilities()">
            <mat-option value="">All</mat-option>
            <mat-option value="service">Service</mat-option>
            <mat-option value="product">Product</mat-option>
            <mat-option value="technology">Technology</mat-option>
            <mat-option value="solution">Solution</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field style="flex: 1">
          <mat-label>Search</mat-label>
          <input matInput [(ngModel)]="searchTerm" (keyup.enter)="loadCapabilities()" placeholder="Search capabilities...">
        </mat-form-field>

        <button mat-raised-button (click)="loadCapabilities()">
          <mat-icon>search</mat-icon> Search
        </button>

        <span class="total-count">{{ total }} capabilities</span>
      </div>

      <!-- Capabilities list -->
      <div *ngIf="loading" style="text-align: center; padding: 24px">
        <mat-spinner></mat-spinner>
      </div>

      <div class="card-grid" *ngIf="!loading">
        <mat-card *ngFor="let cap of capabilities">
          <mat-card-header>
            <mat-icon mat-card-avatar [style.color]="getCategoryColor(cap.category)">
              {{ getCategoryIcon(cap.category) }}
            </mat-icon>
            <mat-card-title>{{ cap.name }}</mat-card-title>
            <mat-card-subtitle>{{ cap.category | titlecase }} · {{ cap.companyName }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>{{ cap.description }}</p>
            <div class="chip-list">
              <mat-chip *ngFor="let kw of cap.keywords?.slice(0, 6)">{{ kw }}</mat-chip>
            </div>
            <p class="source-info" *ngIf="cap.sourceFile">
              <mat-icon class="small-icon">source</mat-icon>
              {{ cap.sourceType }} · {{ getFileName(cap.sourceFile) }}
            </p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-button color="warn" (click)="deleteCapability(cap._id)">
              <mat-icon>delete</mat-icon> Delete
            </button>
          </mat-card-actions>
        </mat-card>
      </div>

      <p *ngIf="!loading && capabilities.length === 0" class="empty-text">
        No capabilities found. Ingest a file or URL to get started.
      </p>
    </div>
  `,
  styles: [`
    .ingest-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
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
    .source-info {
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
export class CapabilitiesComponent implements OnInit {
  capabilities: Capability[] = [];
  total = 0;
  loading = true;
  ingesting = false;

  filterCategory = '';
  searchTerm = '';
  companyName = '';
  ingestUrl = '';

  constructor(private api: ApiService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loadCapabilities();
  }

  loadCapabilities(): void {
    this.loading = true;
    this.api.getCapabilities({
      category: this.filterCategory || undefined,
      search: this.searchTerm || undefined,
    }).subscribe({
      next: (res) => {
        this.capabilities = res.data;
        this.total = res.total;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Failed to load capabilities', 'OK', { duration: 3000 });
      },
    });
  }

  onFileSelected(event: Event, type: string): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.ingesting = true;
    this.api.ingestCapabilityFile(input.files[0], this.companyName).subscribe({
      next: () => {
        this.snackBar.open('File ingested successfully', 'OK', { duration: 3000 });
        this.ingesting = false;
        this.loadCapabilities();
      },
      error: (err) => {
        this.snackBar.open(`Ingestion failed: ${err.error?.error || 'Unknown error'}`, 'OK', { duration: 5000 });
        this.ingesting = false;
      },
    });
  }

  ingestFromUrl(): void {
    this.ingesting = true;
    this.api.ingestCapabilityUrl(this.ingestUrl, this.companyName).subscribe({
      next: () => {
        this.snackBar.open('URL ingested successfully', 'OK', { duration: 3000 });
        this.ingesting = false;
        this.ingestUrl = '';
        this.loadCapabilities();
      },
      error: (err) => {
        this.snackBar.open(`Ingestion failed: ${err.error?.error || 'Unknown error'}`, 'OK', { duration: 5000 });
        this.ingesting = false;
      },
    });
  }

  deleteCapability(id: string): void {
    this.api.deleteCapability(id).subscribe({
      next: () => {
        this.snackBar.open('Capability deleted', 'OK', { duration: 3000 });
        this.loadCapabilities();
      },
    });
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      service: 'miscellaneous_services',
      product: 'inventory_2',
      technology: 'memory',
      solution: 'lightbulb',
    };
    return icons[category] || 'help';
  }

  getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      service: '#1976d2',
      product: '#388e3c',
      technology: '#7b1fa2',
      solution: '#f57c00',
    };
    return colors[category] || '#666';
  }

  getFileName(path: string): string {
    return path.split('/').pop() || path;
  }
}
