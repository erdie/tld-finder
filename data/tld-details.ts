import detailsDataRaw from './iana-tld-details.json' with { type: 'json' };
import { normalizeTld } from '@/lib/utils';

export interface NameServerInfo {
    host: string;
    ips: string[];
}

export interface TLDDetail {
    domain: string;
    title: string;
    type: string;
    status?: string;
    sponsoringOrg: string;
    adminContact: string;
    techContact: string;
    nameServers: NameServerInfo[];
    registryUrl: string | null;
    whoisServer: string | null;
    rdapServer: string | null;
    registrationDate: string | null;
    lastUpdated: string | null;
    scrapedAt: string;
}

const detailsList: TLDDetail[] = (detailsDataRaw as TLDDetail[]) || [];
const detailsMap = new Map<string, TLDDetail>();

for (const item of detailsList) {
    if (item && item.domain) {
        detailsMap.set(normalizeTld(item.domain), item);
    }
}

export function getTldDetail(domain: string): TLDDetail | null {
    return detailsMap.get(normalizeTld(domain)) || null;
}
