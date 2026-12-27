import detailsDataRaw from './iana-tld-details.json' with { type: 'json' };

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
        detailsMap.set(item.domain.toLowerCase().replace(/^\./, ''), item);
    }
}

export function getTldDetail(domain: string): TLDDetail | null {
    const clean = domain.toLowerCase().replace(/^\./, '');
    return detailsMap.get(clean) || null;
}

export function getAllTldDetails(): TLDDetail[] {
    return detailsList;
}
