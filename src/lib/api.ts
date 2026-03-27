/**
 * VoxPrep API Client
 * Handles requests to the Express backend with JWT authentication.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('voxprep_token');
  }

  private setToken(token: string | null) {
    if (token) {
      localStorage.setItem('voxprep_token', token);
    } else {
      localStorage.removeItem('voxprep_token');
    }
  }

  async request(endpoint: string, options: RequestInit = {}) {
    const token = this.getToken();
    const headers = new Headers(options.headers || {});
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    if (!(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data.error || data.msg || data.errors?.[0]?.msg || 'API Request failed';
      const devNote = data.devNote ? ` (Note: ${data.devNote})` : '';
      throw new Error(`${errorMsg}${devNote}`);
    }

    // If login/register, save token
    if (data.token) {
      this.setToken(data.token);
    }

    return data;
  }

  async get(endpoint: string) {
    return this.request(endpoint, { method: 'GET' });
  }

  async post(endpoint: string, body: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async patch(endpoint: string, body: any) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  async delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  logout() {
    this.setToken(null);
  }
}

export const api = new ApiClient();
