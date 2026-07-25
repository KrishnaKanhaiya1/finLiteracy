import axios, { AxiosInstance } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Always refresh auth header from local storage before requests.
    this.client.interceptors.request.use((request) => {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('token');
        if (stored) {
          request.headers.Authorization = `Bearer ${stored}`;
        }
      }
      return request;
    });

    // Load token from localStorage
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
      if (this.token) {
        this.setAuthHeader(this.token);
      }
    }
  }

  private setAuthHeader(token: string) {
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  setToken(token: string) {
    this.token = token;
    this.setAuthHeader(token);
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    delete this.client.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
  }

  hasToken() {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem('token');
  }

  hydrateFromStorage() {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('token');
    if (stored) {
      this.setAuthHeader(stored);
      this.token = stored;
    }
  }

  // Auth endpoints
  async register(email: string, password: string, name: string, age?: number) {
    const { data } = await this.client.post('/auth/register', { email, password, name, age });
    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  async login(email: string, password: string) {
    const { data } = await this.client.post('/auth/login', { email, password });
    if (data.token) {
      this.setToken(data.token);
    }
    return data;
  }

  async getProfile() {
    const { data } = await this.client.get('/auth/profile');
    return data;
  }

  async updateProfile(profile: Record<string, any>) {
    const { data } = await this.client.put('/auth/profile', profile);
    return data;
  }

  // AI Coach endpoints
  async chat(content: string, language: string = 'en') {
    const { data } = await this.client.post('/coach/chat', { content, language });
    return data;
  }

  async analyzeScam(text_input: string, language: string = 'en') {
    const { data } = await this.client.post('/coach/analyze-scam', { text_input, language });
    return data;
  }

  async getRiskProfile() {
    const { data } = await this.client.get('/coach/risk-profile');
    return data;
  }

  async updateRiskProfile(profileData: Record<string, any>) {
    const { data } = await this.client.put('/coach/risk-profile', profileData);
    return data;
  }

  // Lesson endpoints
  async getLessons(language: string = 'en', category?: string) {
    const params = new URLSearchParams({ language });
    if (category) params.append('category', category);
    const { data } = await this.client.get(`/lessons?${params}`);
    return data;
  }

  async getLesson(lessonId: string) {
    const { data } = await this.client.get(`/lessons/${lessonId}`);
    return data;
  }

  async completeLesson(lessonId: string, quiz_score?: number) {
    const { data } = await this.client.post(`/lessons/${lessonId}/complete`, { quiz_score });
    return data;
  }

  async getRecommendedLessons() {
    const { data } = await this.client.get('/lessons/recommended/list');
    return data;
  }

  async getLessonProgress() {
    const { data } = await this.client.get('/lessons/progress/stats');
    return data;
  }

  // Simulator endpoints
  async simulateSIP(monthlyAmount: number, returnRate: number, years: number) {
    const { data } = await this.client.post('/simulator/sip', { monthlyAmount, returnRate, years });
    return data;
  }

  async compareInvestmentProducts(monthlyAmount: number, years: number) {
    const { data } = await this.client.post('/simulator/compare', { monthlyAmount, years });
    return data;
  }

  async calculateInterest(principal: number, rate: number, years: number, compound: boolean = true) {
    const { data } = await this.client.post('/simulator/interest', { principal, rate, years, compound });
    return data;
  }

  // Dashboard endpoints
  async getUserDashboard() {
    const { data } = await this.client.get('/dashboard/user');
    return data;
  }

  async getAdminDashboard() {
    const { data } = await this.client.get('/dashboard/admin');
    return data;
  }

  // Transactions / Nudges
  async simulateTransaction(amount: number, merchant: string, category: string) {
    const { data } = await this.client.post('/transactions/simulate', { amount, merchant, category });
    return data;
  }
}

export const apiClient = new ApiClient();
