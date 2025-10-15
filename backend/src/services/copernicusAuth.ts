import axios from 'axios';
import { OAuth2TokenResponse } from '../types/auth';

export class CopernicusAuthService {
  private readonly tokenUrl = 'https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token';
  private readonly username: string;
  private readonly password: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    // Use OAuth client credentials for Sentinel Hub API
    this.username = process.env.COPERNICUS_CLIENT_ID || '';
    this.password = process.env.COPERNICUS_CLIENT_SECRET || '';

    if (!this.username || !this.password) {
      console.warn('[Copernicus Auth] OAuth credentials not configured. Set COPERNICUS_CLIENT_ID and COPERNICUS_CLIENT_SECRET environment variables.');
    }
  }

  isConfigured(): boolean {
    return !!(this.username && this.password);
  }

  async getAccessToken(): Promise<string> {
    if (!this.isConfigured()) {
      throw new Error('Copernicus OAuth2 credentials not configured');
    }

    // Check if token is still valid (with 60s buffer)
    if (this.accessToken && Date.now() < this.tokenExpiry - 60000) {
      return this.accessToken;
    }

    // Request new token with retry logic
    const maxRetries = 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const response = await axios.post<OAuth2TokenResponse>(
          this.tokenUrl,
          new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: this.username,
            client_secret: this.password,
          }),
          {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: 10000,
          }
        );

        this.accessToken = response.data.access_token;
        this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);

        console.log(`[Copernicus Auth] Token refreshed, expires in ${response.data.expires_in} seconds`);

        return this.accessToken;
      } catch (error) {
        attempt++;
        
        if (axios.isAxiosError(error)) {
          console.error(`[Copernicus Auth] Token fetch attempt ${attempt}/${maxRetries} failed:`, {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
          });
        } else {
          console.error(`[Copernicus Auth] Token fetch attempt ${attempt}/${maxRetries} failed:`, error);
        }

        if (attempt >= maxRetries) {
          throw new Error('Failed to obtain Copernicus access token after multiple attempts');
        }

        // Exponential backoff
        await this.sleep(1000 * Math.pow(2, attempt));
      }
    }

    throw new Error('Failed to obtain access token');
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  clearToken(): void {
    this.accessToken = null;
    this.tokenExpiry = 0;
  }
}

