import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule,
  ],
  template: `
    <mat-toolbar color="primary" class="app-toolbar">
      <mat-icon>hub</mat-icon>
      <span class="toolbar-title">RAG Client Matching</span>
      <nav class="nav-links">
        <a mat-button routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
          <mat-icon>dashboard</mat-icon> Dashboard
        </a>
        <a mat-button routerLink="/capabilities" routerLinkActive="active">
          <mat-icon>build</mat-icon> Capabilities
        </a>
        <a mat-button routerLink="/clients" routerLinkActive="active">
          <mat-icon>business</mat-icon> Clients
        </a>
        <a mat-button routerLink="/matches" routerLinkActive="active">
          <mat-icon>compare_arrows</mat-icon> Matches
        </a>
      </nav>
    </mat-toolbar>
    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .app-toolbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      display: flex;
      gap: 12px;
    }
    .toolbar-title {
      font-size: 18px;
      margin-right: 24px;
    }
    .nav-links {
      display: flex;
      gap: 4px;
    }
    .nav-links a {
      color: rgba(255, 255, 255, 0.85);
    }
    .nav-links a.active {
      color: #fff;
      background: rgba(255, 255, 255, 0.15);
    }
    main {
      min-height: calc(100vh - 64px);
    }
  `],
})
export class AppComponent {}
