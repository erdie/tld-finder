import tldData from './iana-tld.json';

export interface TLD {
    domain: string;
    type: string;
    tldManager: string;
    status?: string;
}

export interface TldCounts {
    total: number;
    generic: number;
    countryCode: number;
    sponsored: number;
    active: number;
    retired: number;
}

export const tlds: TLD[] = tldData;

let tldMapCache: Map<string, TLD> | null = null;

export function getTldByDomain(domain: string): TLD | undefined {
    if (!tldMapCache) {
        tldMapCache = new Map<string, TLD>();
        for (const t of tlds) {
            tldMapCache.set(t.domain.toLowerCase().replace(/^\./, ''), t);
        }
    }
    return tldMapCache.get(domain.toLowerCase().replace(/^\./, ''));
}

export function getTldCounts(): TldCounts {
    let generic = 0;
    let countryCode = 0;
    let sponsored = 0;
    let active = 0;
    let retired = 0;

    for (const t of tlds) {
        if (t.type === 'generic') generic++;
        else if (t.type === 'country-code') countryCode++;
        else if (t.type === 'sponsored') sponsored++;

        const status = (t.status || 'active').toLowerCase();
        if (status === 'active') active++;
        else if (status === 'retired') retired++;
    }

    return {
        total: tlds.length,
        generic,
        countryCode,
        sponsored,
        active,
        retired,
    };
}
