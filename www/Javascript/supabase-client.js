class SupabaseClientFactory {
    static create() {
        const config = window.ENT_SUPABASE_CONFIG;
        const isConfigured = config
            && !config.url.startsWith('YOUR_')
            && !config.anonKey.startsWith('YOUR_');

        if (!isConfigured || !window.supabase) {
            return null;
        }

        const storageKey = `sb-${new URL(config.url).hostname.split('.')[0]}-auth-token`;
        // Discard legacy persistent sessions; never copy tokens into tab storage.
        try {
            for (const key of [storageKey, `${storageKey}-code-verifier`, `${storageKey}-user`]) {
                window.localStorage.removeItem(key);
            }
        } catch { /* Persistent storage may be blocked by browser settings. */ }

        let storage;
        try {
            storage = window.sessionStorage;
            const probe = `${storageKey}-storage-check`;
            storage.setItem(probe, '1');
            storage.removeItem(probe);
        } catch {
            // Never fall back to localStorage when tab storage is unavailable.
            return null;
        }

        return window.supabase.createClient(config.url, config.anonKey, {
            auth: { debug: false, storage, storageKey, persistSession: true, autoRefreshToken: true }
        });
    }
}

window.entSupabase = SupabaseClientFactory.create();
