import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { CapabilitiesComponent } from './components/capabilities/capabilities.component';
import { ClientsComponent } from './components/clients/clients.component';
import { MatchesComponent } from './components/matches/matches.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'capabilities', component: CapabilitiesComponent },
  { path: 'clients', component: ClientsComponent },
  { path: 'matches', component: MatchesComponent },
  { path: '**', redirectTo: '' },
];
