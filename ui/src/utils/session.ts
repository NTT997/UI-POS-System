export type SessionData = {
    token: string;
    expiresAt: number; // UNIX timestamp in milliseconds
};

const SESSION_KEY = "pos_session";

export function getSession(): SessionData | null {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
}

export function setSession(data: SessionData): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

export function clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
}

export function isSessionValid(): boolean | null {
    const session = getSession();
    return session && session.expiresAt > Date.now();
}

export function isSessionExpired(): boolean {
    const session = getSession();
    return !session || session.expiresAt <= Date.now();
}

export function updateSessionExpiration(newExpiresAt: number): void {
    const session = getSession();
    if (session) {
        session.expiresAt = newExpiresAt;
        setSession(session);
    }
}

export function getAuthToken(): string | null {
    const session = getSession();
    return session?.token || null;
}

// Optional: Extract exp from JWT
function decodeJWT(token: string): any {
    try {
        const base64Payload = token.split(".")[1];
        const payload = atob(base64Payload);
        return JSON.parse(payload);
    } catch {
        return null;
    }
}

export function setSessionFromToken(token: string): void {
    const payload = decodeJWT(token);
    if (payload?.exp) {
        const session: SessionData = {
            token,
            expiresAt: payload.exp * 1000,
        };
        setSession(session);
    }
}
