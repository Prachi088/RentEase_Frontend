import { User, PlatformRole, ApiResponse } from '../types';
import { apiClient } from './api/apiClient';

const STORAGE_KEYS = { CURRENT_USER: 'rentease_current_user', AUTH_TOKEN: 'rentease_auth_token' };
type BackendAuth = { token: string; userId: string; email: string; fullName: string; roles: string[] };
type BackendProfile = { id: string; email: string; fullName: string; phone: string; roles: string[]; kycVerified: boolean; trustScore: number };
export type OtpStart = { resendAfterSeconds: number };
export type ResetAuthorization = { resetToken: string; expiresInSeconds: number };

function failure<T>(error: unknown): ApiResponse<T> {
  return { success: false, message: error instanceof Error ? error.message : 'Unable to reach the RentEase service.', data: null as T };
}
function toUser(data: BackendAuth): User {
  const roleNames = (data.roles || []).map((role) => role.replace(/^ROLE_/, ''));
  const roleName = roleNames.includes('SUPER_ADMIN') ? 'ADMIN' : roleNames.find((role) => ['CUSTOMER', 'PROVIDER', 'BROKER', 'ADMIN'].includes(role)) || 'CUSTOMER';
  return { id: data.userId, name: data.fullName, email: data.email, phone: '', role: roleName as PlatformRole, isVerified: true, memberSince: '', trustScore: undefined };
}

export const authService = {
  getCurrentUser(): User | null {
    try {
      if (!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)) return null;
      const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return raw ? JSON.parse(raw) as User : null;
    } catch { return null; }
  },
  getAuthToken(): string | null {
    try { return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN); } catch { return null; }
  },
  isAuthenticated(): boolean { return !!this.getCurrentUser() && !!this.getAuthToken(); },
  async restoreSession(): Promise<User | null> {
    if (!this.getAuthToken()) return null;
    try {
      const response = await apiClient.get<BackendProfile>('/v1/auth/me');
      if (!response.success || !response.data?.id) throw new Error('Session expired');
      const profile = response.data;
      const user = toUser({ token: this.getAuthToken()!, userId: profile.id, email: profile.email, fullName: profile.fullName, roles: profile.roles });
      user.phone = profile.phone || '';
      user.isVerified = profile.kycVerified;
      user.trustScore = profile.trustScore;
      this.setCurrentUser(user, this.getAuthToken()!);
      return user;
    } catch {
      this.logout();
      return null;
    }
  },
  setCurrentUser(user: User, token: string): void {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  },
  async loginWithEmail(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    try {
      const response = await apiClient.post<BackendAuth>('/v1/auth/login', { email: email.trim().toLowerCase(), password });
      if (!response.success || !response.data?.token) return { success: false, message: response.message || 'Sign in failed.', data: null as never };
      const user = toUser(response.data);
      this.setCurrentUser(user, response.data.token);
      return { ...response, data: { user, token: response.data.token } };
    } catch (error) { return failure(error); }
  },
  async requestRegistration(name: string, email: string, phone: string, password: string, role: PlatformRole): Promise<ApiResponse<OtpStart>> {
    const parts = name.trim().split(/\s+/);
    try {
      return await apiClient.post<OtpStart>('/v1/auth/register', {
        firstName: parts[0] || 'User', lastName: parts.slice(1).join(' ') || 'Member',
        email: email.trim().toLowerCase(), phone: phone.trim(), password, role,
      });
    } catch (error) { return failure(error); }
  },
  async verifyRegistration(email: string, otp: string): Promise<ApiResponse<string>> {
    try { return await apiClient.post<string>('/v1/auth/register/verify', { email: email.trim().toLowerCase(), otp }); }
    catch (error) { return failure(error); }
  },
  async resendRegistration(email: string): Promise<ApiResponse<OtpStart>> {
    try { return await apiClient.post<OtpStart>('/v1/auth/register/resend', { email: email.trim().toLowerCase() }); }
    catch (error) { return failure(error); }
  },
  async requestEmailVerification(email: string): Promise<ApiResponse<OtpStart>> {
    try { return await apiClient.post<OtpStart>('/v1/auth/email/verification/send', { email: email.trim().toLowerCase() }); }
    catch (error) { return failure(error); }
  },
  async resendEmailVerification(email: string): Promise<ApiResponse<OtpStart>> {
    try { return await apiClient.post<OtpStart>('/v1/auth/email/verification/resend', { email: email.trim().toLowerCase() }); }
    catch (error) { return failure(error); }
  },
  async verifyEmail(email: string, otp: string): Promise<ApiResponse<string>> {
    try { return await apiClient.post<string>('/v1/auth/email/verification/verify', { email: email.trim().toLowerCase(), otp }); }
    catch (error) { return failure(error); }
  },
  async requestPasswordReset(email: string): Promise<ApiResponse<OtpStart>> {
    try { return await apiClient.post<OtpStart>('/v1/auth/password/forgot', { email: email.trim().toLowerCase() }); }
    catch (error) { return failure(error); }
  },
  async resendPasswordReset(email: string): Promise<ApiResponse<OtpStart>> {
    try { return await apiClient.post<OtpStart>('/v1/auth/password/forgot/resend', { email: email.trim().toLowerCase() }); }
    catch (error) { return failure(error); }
  },
  async verifyPasswordOtp(email: string, otp: string): Promise<ApiResponse<ResetAuthorization>> {
    try { return await apiClient.post<ResetAuthorization>('/v1/auth/password/forgot/verify', { email: email.trim().toLowerCase(), otp }); }
    catch (error) { return failure(error); }
  },
  async resetPassword(email: string, resetToken: string, newPassword: string): Promise<ApiResponse<string>> {
    try { return await apiClient.post<string>('/v1/auth/password/reset', { email: email.trim().toLowerCase(), resetToken, newPassword }); }
    catch (error) { return failure(error); }
  },
  async register(name: string, email: string, phone: string, password: string, role: PlatformRole): Promise<ApiResponse<OtpStart>> {
    return this.requestRegistration(name, email, phone, password, role);
  },
  logout(): void {
    try { localStorage.removeItem(STORAGE_KEYS.CURRENT_USER); localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN); } catch { /* storage may be disabled */ }
  },
};
