import { cacheProvider } from './init';

const VERSION_TTL = 24 * 60 * 60; // a day, old keys expire on their own ttl

async function readVersion(scope: string): Promise<number> {
    try {
        const value = await cacheProvider.get(`cache-version:${scope}`);
        return Number(value ?? 0);
    } catch {
        return 0;
    }
}

// bump the scope version: every old key becomes unreachable and expires by ttl
export async function invalidateCache(scope: string): Promise<void> {
    try {
        const version = await readVersion(scope);
        await cacheProvider.set(`cache-version:${scope}`, version + 1, VERSION_TTL);
    } catch {
        // cache is best-effort, never fail the request because of it
    }
}

// read-through cache keyed by scope + current version
export async function withVersionedCache<T>(
    scope: string,
    key: string,
    ttl: number,
    load: () => Promise<T>
): Promise<T> {
    let cacheKey: string | null = null;
    try {
        const version = await readVersion(scope);
        cacheKey = `${scope}:v${version}:${key}`;
        const cached = await cacheProvider.get(cacheKey);
        if (cached) return JSON.parse(cached) as T;
    } catch {
        cacheKey = null;
    }

    const value = await load();

    if (cacheKey) {
        try {
            await cacheProvider.set(cacheKey, JSON.stringify(value), ttl);
        } catch {
            // ignore cache write errors
        }
    }
    return value;
}
