import type { MetadataRoute } from 'next';
import { tlds } from '@/data/tlds';
import { getBaseUrl } from '@/lib/site-config';
import { normalizeTld } from '@/lib/utils';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = getBaseUrl();
    const now = new Date();

    const tldEntries: MetadataRoute.Sitemap = tlds.map(tld => {
        const cleanDomain = normalizeTld(tld.domain);
        return {
            url: `${baseUrl}/tld/${cleanDomain}`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.8,
        };
    });

    return [
        {
            url: baseUrl,
            lastModified: now,
            changeFrequency: 'daily',
            priority: 1.0,
        },
        ...tldEntries,
    ];
}
