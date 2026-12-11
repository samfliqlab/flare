// Which art set this build uses. The main build is the photoreal set; `VITE_ART=cgi` builds the
// 3D game-CGI idol copy served at /flare/cgi/. Both live on one domain, so storage keys are kept apart.
export const ART: 'photo' | 'cgi' = (import.meta.env as Record<string, string | undefined>).VITE_ART === 'cgi' ? 'cgi' : 'photo';
export const storageKey = (key: string) => (ART === 'photo' ? key : `${key}.${ART}`);
