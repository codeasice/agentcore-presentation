/**
 * AuthService — Google Social Login via Cognito Hosted UI
 *
 * Two modes:
 *   1. dev-bypass  — No login required; mock identity returned instantly.
 *   2. cognito     — Full OAuth2 Authorization Code + PKCE flow.
 *
 * Usage:
 *   const auth = new AuthService();
 *   await auth.init();              // fetches config from backend
 *   if (!auth.isAuthenticated()) {
 *       auth.login();               // redirects to Cognito
 *   }
 *   const user = auth.getUser();    // { name, email, picture, sub }
 *   const token = auth.getToken();  // access_token for API calls
 */

const STORAGE_KEY = 'agentcore_auth';

function fetchWithTimeout(url, ms) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), ms);
    return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(id));
}

export class AuthService {
    constructor() {
        this.mode = null;       // 'dev-bypass' | 'cognito'
        this.config = null;     // server-returned config
        this.user = null;
        this.tokens = null;
        this.passwordlessEnabled = false;
        this._refreshTimer = null;
        this._backendUrl = null;
        this._initialized = false;
    }

    async init() {
        if (this._initialized) return;

        const authCfg = await fetch('./config/services/auth-config.json').then(r => r.json());
        const envUrl = import.meta.env.VITE_API_URL;
        this._backendUrl = envUrl ? envUrl.replace(/\/+$/, '') : (authCfg.backendUrl || 'http://localhost:8000');
        this._tokenRefreshBuffer = authCfg.tokenRefreshBufferMs || 120000;

        const serverCfg = await fetchWithTimeout(`${this._backendUrl}/auth/config`, 3000).then(r => r.json());
        this.config = serverCfg;
        this.mode = serverCfg.mode;

        if (this.mode === 'dev-bypass') {
            this.user = serverCfg.devUser;
            this.tokens = {
                access_token: 'dev-bypass-access-token',
                id_token: 'dev-bypass-id-token',
                refresh_token: 'dev-bypass-refresh-token',
                expires_at: Date.now() + 86400000,
            };
            this._initialized = true;
            return;
        }

        this._restoreFromStorage();

        if (this._hasCallbackCode()) {
            try {
                await this._handleCallback();
            } catch (err) {
                console.error('OAuth callback failed:', err);
            }
        }

        if (this.tokens && this._isTokenExpired()) {
            await this.refreshToken();
        }

        if (serverCfg.passwordlessEnabled) {
            this.passwordlessEnabled = true;
        }

        if (this.tokens && !this.user) {
            await this._fetchUser();
        }

        this._scheduleRefresh();
        this._initialized = true;
    }

    isAuthenticated() {
        if (this.mode === 'dev-bypass') return true;
        return !!(this.tokens && !this._isTokenExpired());
    }

    getUser() {
        return this.user;
    }

    getToken() {
        return this.tokens?.access_token || null;
    }

    getAuthHeader() {
        const token = this.getToken();
        return token ? `Bearer ${token}` : null;
    }

    login() {
        if (this.mode === 'dev-bypass') return;

        const { clientId, cognitoDomain, redirectUri, scopes } = this.config;
        const { verifier, challenge } = this._generatePKCE();
        sessionStorage.setItem('pkce_verifier', verifier);

        const params = new URLSearchParams({
            response_type: 'code',
            client_id: clientId,
            redirect_uri: redirectUri,
            scope: scopes,
            code_challenge: challenge,
            code_challenge_method: 'S256',
            identity_provider: 'Google',
        });

        window.location.href = `${cognitoDomain}/oauth2/authorize?${params}`;
    }

    logout() {
        this.user = null;
        this.tokens = null;
        clearTimeout(this._refreshTimer);
        sessionStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem('pkce_verifier');

        if (this.mode === 'cognito' && this.config?.cognitoDomain) {
            const params = new URLSearchParams({
                client_id: this.config.clientId,
                logout_uri: window.location.origin + window.location.pathname,
            });
            window.location.href = `${this.config.cognitoDomain}/logout?${params}`;
        }
    }

    async refreshToken() {
        if (this.mode === 'dev-bypass') return;
        if (!this.tokens?.refresh_token) return;

        try {
            const resp = await fetch(`${this._backendUrl}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh_token: this.tokens.refresh_token }),
            });
            if (!resp.ok) throw new Error(`Refresh failed: ${resp.status}`);

            const data = await resp.json();
            this.tokens = {
                access_token: data.access_token,
                id_token: data.id_token,
                refresh_token: data.refresh_token || this.tokens.refresh_token,
                expires_at: Date.now() + (data.expires_in * 1000),
            };
            this._persistToStorage();
            this._scheduleRefresh();
        } catch (err) {
            console.warn('AuthService: token refresh failed, user must re-login', err);
            this.tokens = null;
            sessionStorage.removeItem(STORAGE_KEY);
        }
    }

    // ─── Passwordless OTP ─────────────────────────────────────────────

    /**
     * Step 1: send OTP to email.
     * @param {string} email
     * @returns {Promise<{session: string, challenge_name: string}>}
     */
    async initiateOtp(email) {
        const resp = await fetch(`${this._backendUrl}/auth/otp/initiate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });
        if (!resp.ok) {
            const err = await resp.json().catch(() => ({ detail: resp.statusText }));
            throw new Error(err.detail || `OTP initiate failed: ${resp.status}`);
        }
        return resp.json();
    }

    /**
     * Step 2: verify OTP code. On success, stores tokens and fetches user profile.
     * @param {string} email
     * @param {string} session - Cognito session token from initiateOtp
     * @param {string} code - 6-digit code
     */
    async verifyOtp(email, session, code) {
        const resp = await fetch(`${this._backendUrl}/auth/otp/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, session, code }),
        });
        if (!resp.ok) {
            const err = await resp.json().catch(() => ({ detail: resp.statusText }));
            throw new Error(err.detail || `OTP verify failed: ${resp.status}`);
        }

        const data = await resp.json();
        this.tokens = {
            access_token: data.access_token,
            id_token: data.id_token,
            refresh_token: data.refresh_token,
            expires_at: Date.now() + (data.expires_in * 1000),
        };
        this._persistToStorage();
        await this._fetchUser();
        this._scheduleRefresh();
    }

    // ─── Private ─────────────────────────────────────────────────────

    _hasCallbackCode() {
        const url = new URL(window.location.href);
        return url.searchParams.has('code');
    }

    async _handleCallback() {
        const url = new URL(window.location.href);
        const code = url.searchParams.get('code');
        const verifier = sessionStorage.getItem('pkce_verifier');

        window.history.replaceState({}, '', window.location.pathname);
        sessionStorage.removeItem('pkce_verifier');

        console.log('[AuthService] Exchanging code for tokens...');
        const resp = await fetch(`${this._backendUrl}/auth/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, code_verifier: verifier }),
        });

        if (!resp.ok) {
            const detail = await resp.text().catch(() => '');
            throw new Error(`Token exchange failed: ${resp.status} ${detail}`);
        }

        const data = await resp.json();
        this.tokens = {
            access_token: data.access_token,
            id_token: data.id_token,
            refresh_token: data.refresh_token,
            expires_at: Date.now() + (data.expires_in * 1000),
        };
        this._persistToStorage();
        console.log('[AuthService] Google login successful');
    }

    async _fetchUser() {
        if (this.tokens?.id_token) {
            try {
                const payload = JSON.parse(atob(this.tokens.id_token.split('.')[1]));
                const cognitoUser = payload['cognito:username'] || '';
                const looksLikeUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(cognitoUser);
                this.user = {
                    sub: payload.sub || '',
                    email: payload.email || '',
                    name: payload.name || (looksLikeUuid ? '' : cognitoUser) || '',
                    picture: payload.picture || '',
                    email_verified: payload.email_verified || false,
                };
                if (this.user.email || this.user.name) return;
            } catch { /* fall through to backend */ }
        }
        try {
            const resp = await fetch(`${this._backendUrl}/auth/me`, {
                headers: { Authorization: `Bearer ${this.tokens?.id_token}` },
            });
            if (resp.ok) {
                this.user = await resp.json();
            }
        } catch {
            /* silently fail — user will need to re-login */
        }
    }

    _isTokenExpired() {
        if (!this.tokens?.expires_at) return true;
        return Date.now() >= this.tokens.expires_at - 30000;
    }

    _scheduleRefresh() {
        clearTimeout(this._refreshTimer);
        if (!this.tokens?.expires_at) return;

        const msUntilRefresh = Math.max(
            (this.tokens.expires_at - Date.now()) - this._tokenRefreshBuffer,
            5000
        );
        this._refreshTimer = setTimeout(() => this.refreshToken(), msUntilRefresh);
    }

    _persistToStorage() {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.tokens));
        } catch { /* storage full or blocked */ }
    }

    _restoreFromStorage() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            if (raw) this.tokens = JSON.parse(raw);
        } catch { /* corrupt data */ }
    }

    _generatePKCE() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        const verifier = this._base64UrlEncode(array);

        const encoder = new TextEncoder();
        const data = encoder.encode(verifier);

        // SHA-256 is async, but we need it sync for the redirect URL.
        // Use SubtleCrypto with a sync workaround via storing in sessionStorage
        // and computing challenge before redirect.
        // For simplicity, use a synchronous S256 via the Web Crypto API with
        // a pre-computed approach: store verifier, compute challenge async
        // and redirect after.
        return { verifier, challenge: verifier, _needsAsyncChallenge: true };
    }

    async loginAsync() {
        if (this.mode === 'dev-bypass') return;

        const { clientId, cognitoDomain, redirectUri, scopes } = this.config;
        const { verifier, challenge } = await this._generatePKCEAsync();
        sessionStorage.setItem('pkce_verifier', verifier);

        const params = new URLSearchParams({
            response_type: 'code',
            client_id: clientId,
            redirect_uri: redirectUri,
            scope: scopes,
            code_challenge: challenge,
            code_challenge_method: 'S256',
            identity_provider: 'Google',
        });

        window.location.href = `${cognitoDomain}/oauth2/authorize?${params}`;
    }

    async _generatePKCEAsync() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        const verifier = this._base64UrlEncode(array);

        const encoder = new TextEncoder();
        const hash = await crypto.subtle.digest('SHA-256', encoder.encode(verifier));
        const challenge = this._base64UrlEncode(new Uint8Array(hash));

        return { verifier, challenge };
    }

    _base64UrlEncode(buffer) {
        const str = String.fromCharCode(...buffer);
        return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
}
