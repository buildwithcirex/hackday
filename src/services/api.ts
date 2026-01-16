import axios, { AxiosInstance } from 'axios';
import { ApiResponse, User, Team, ProblemStatement, Score, LeaderboardEntry, SystemConfig } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Add token to requests if available
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle token expiration
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  async logout(): Promise<ApiResponse> {
    const response = await this.api.post('/auth/logout');
    return response.data;
  }

  async getProfile(): Promise<ApiResponse<{ user: User }>> {
    const response = await this.api.get('/auth/profile');
    return response.data;
  }

  // Admin endpoints
  async createUser(data: { email: string; password: string; role: string; teamName?: string }): Promise<ApiResponse> {
    const response = await this.api.post('/admin/users', data);
    return response.data;
  }

  async getAllUsers(): Promise<ApiResponse<{ users: User[] }>> {
    const response = await this.api.get('/admin/users');
    return response.data;
  }

  async createProblemStatement(data: { title: string; description: string; trackType?: string }): Promise<ApiResponse> {
    const response = await this.api.post('/admin/problem-statements', data);
    return response.data;
  }

  async getAllProblemStatements(): Promise<ApiResponse<{ problemStatements: ProblemStatement[] }>> {
    const response = await this.api.get('/admin/problem-statements');
    return response.data;
  }

  async updateProblemStatement(id: string, data: Partial<ProblemStatement>): Promise<ApiResponse> {
    const response = await this.api.put(`/admin/problem-statements/${id}`, data);
    return response.data;
  }

  async deleteProblemStatement(id: string): Promise<ApiResponse> {
    const response = await this.api.delete(`/admin/problem-statements/${id}`);
    return response.data;
  }

  async toggleSubmissions(submissionsOpen: boolean): Promise<ApiResponse<{ config: SystemConfig }>> {
    const response = await this.api.post('/admin/toggle-submissions', { submissionsOpen });
    return response.data;
  }

  async toggleLeaderboard(leaderboardVisible: boolean): Promise<ApiResponse<{ config: SystemConfig }>> {
    const response = await this.api.post('/admin/toggle-leaderboard', { leaderboardVisible });
    return response.data;
  }

  async getSystemConfig(): Promise<ApiResponse<{ config: SystemConfig }>> {
    const response = await this.api.get('/admin/system-config');
    return response.data;
  }

  async getAllTeams(): Promise<ApiResponse<{ teams: Team[] }>> {
    const response = await this.api.get('/admin/teams');
    return response.data;
  }

  async getMasterLeaderboard(): Promise<ApiResponse<{ leaderboard: LeaderboardEntry[] }>> {
    const response = await this.api.get('/admin/leaderboard');
    return response.data;
  }

  // Team endpoints
  async selectTrack(data: {
    track: string;
    problemStatementId?: string;
    customTechStack?: string;
    tags?: string[];
  }): Promise<ApiResponse> {
    const response = await this.api.patch('/teams/select-track', data);
    return response.data;
  }

  async getMyTeam(): Promise<ApiResponse<{ team: Team; avgScore: number; rank: number | null }>> {
    const response = await this.api.get('/teams/me');
    return response.data;
  }

  async submitProject(data: {
    problemStatementId?: string;
    githubLink?: string;
    demoLink?: string;
    description: string;
    pptUrl?: string;
    videoUrl?: string;
  }): Promise<ApiResponse> {
    const response = await this.api.post('/teams/submit', data);
    return response.data;
  }

  async getProblemStatements(track?: string): Promise<ApiResponse<{ problemStatements: ProblemStatement[] }>> {
    const response = await this.api.get('/teams/problem-statements', {
      params: { track }
    });
    return response.data;
  }

  async getLeaderboard(): Promise<ApiResponse<{ leaderboard: LeaderboardEntry[] }>> {
    const response = await this.api.get('/teams/leaderboard');
    return response.data;
  }

  // Judge endpoints
  async getTeamsForJudging(): Promise<ApiResponse<{ teams: Team[] }>> {
    const response = await this.api.get('/judge/teams');
    return response.data;
  }

  async getTeamProject(teamId: string): Promise<ApiResponse<{ team: Team }>> {
    const response = await this.api.get(`/judge/teams/${teamId}`);
    return response.data;
  }

  async scoreTeam(data: {
    teamId: string;
    criteriaScores: Record<string, number>;
    totalScore: number;
    feedback?: string;
  }): Promise<ApiResponse> {
    const response = await this.api.post('/judge/score', data);
    return response.data;
  }

  async getMyScores(): Promise<ApiResponse<{ scores: Score[] }>> {
    const response = await this.api.get('/judge/my-scores');
    return response.data;
  }
}

export default new ApiService();
