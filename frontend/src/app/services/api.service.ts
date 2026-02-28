import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '../models/api.model';
import { Capability, CapabilityStats } from '../models/capability.model';
import { Client, ClientStats } from '../models/client.model';
import { Match, MatchStats } from '../models/match.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = '/api';

  constructor(private http: HttpClient) {}

  // Capabilities
  getCapabilities(params?: { category?: string; search?: string; page?: number; limit?: number }): Observable<PaginatedResponse<Capability>> {
    let httpParams = new HttpParams();
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
    return this.http.get<PaginatedResponse<Capability>>(`${this.baseUrl}/capabilities`, { params: httpParams });
  }

  getCapabilityStats(): Observable<CapabilityStats> {
    return this.http.get<CapabilityStats>(`${this.baseUrl}/capabilities/stats`);
  }

  getCapability(id: string): Observable<Capability> {
    return this.http.get<Capability>(`${this.baseUrl}/capabilities/${id}`);
  }

  ingestCapabilityFile(file: File, companyName: string): Observable<unknown> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('companyName', companyName);
    return this.http.post(`${this.baseUrl}/capabilities/ingest/file`, formData);
  }

  ingestCapabilityUrl(url: string, companyName: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/capabilities/ingest/url`, { url, companyName });
  }

  deleteCapability(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/capabilities/${id}`);
  }

  // Clients
  getClients(params?: { industry?: string; search?: string; page?: number; limit?: number }): Observable<PaginatedResponse<Client>> {
    let httpParams = new HttpParams();
    if (params?.industry) httpParams = httpParams.set('industry', params.industry);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
    return this.http.get<PaginatedResponse<Client>>(`${this.baseUrl}/clients`, { params: httpParams });
  }

  getClientStats(): Observable<ClientStats> {
    return this.http.get<ClientStats>(`${this.baseUrl}/clients/stats`);
  }

  getClient(id: string): Observable<Client> {
    return this.http.get<Client>(`${this.baseUrl}/clients/${id}`);
  }

  ingestClientFile(file: File): Observable<unknown> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/clients/ingest/file`, formData);
  }

  ingestClientUrl(url: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/clients/ingest/url`, { url });
  }

  deleteClient(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/clients/${id}`);
  }

  // Matches
  getMatches(params?: { status?: string; minScore?: number; page?: number; limit?: number }): Observable<PaginatedResponse<Match>> {
    let httpParams = new HttpParams();
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.minScore) httpParams = httpParams.set('minScore', params.minScore.toString());
    if (params?.page) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit) httpParams = httpParams.set('limit', params.limit.toString());
    return this.http.get<PaginatedResponse<Match>>(`${this.baseUrl}/matches`, { params: httpParams });
  }

  getMatchStats(): Observable<MatchStats> {
    return this.http.get<MatchStats>(`${this.baseUrl}/matches/stats`);
  }

  getMatch(id: string): Observable<Match> {
    return this.http.get<Match>(`${this.baseUrl}/matches/${id}`);
  }

  updateMatch(id: string, update: { status?: string; assignedTo?: string; notes?: string }): Observable<Match> {
    return this.http.patch<Match>(`${this.baseUrl}/matches/${id}`, update);
  }

  runMatching(clientId?: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/matches/run`, { clientId });
  }

  runAllMatching(): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/matches/run-all`, {});
  }

  // Pipeline
  runPipeline(capabilitySources: string[], clientSources: string[], companyName: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/pipeline`, { capabilitySources, clientSources, companyName });
  }

  // Health
  getHealth(): Observable<{ status: string; timestamp: string; mongodb: string }> {
    return this.http.get<{ status: string; timestamp: string; mongodb: string }>(`${this.baseUrl}/health`);
  }
}
