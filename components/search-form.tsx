"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import type { TLD, TldCounts } from "@/data/tlds"
import type { DomainHack } from "@/lib/domain-hacks"
import type { DomainLookupResult, LookupProtocol } from "@/lib/rdap"
import { cleanDomainInput, getErrorMessage } from "@/lib/utils"
import { TldList } from "@/components/tld-list"
import { Button } from "@/components/ui/button"
import { MaterialIcon } from "@/components/ui/material-icon"

const DomainHacks = dynamic(
    () => import("@/components/domain-hacks").then((m) => m.DomainHacks),
    { ssr: false }
)

const SearchFilterPanel = dynamic(
    () => import("@/components/search-filter-panel").then((m) => m.SearchFilterPanel),
    { ssr: false }
)

interface IndexedTLD extends TLD {
    _domainLower: string;
    _managerLower: string;
    _typeLower: string;
    _statusLower: string;
}

function indexTlds(list: TLD[]): IndexedTLD[] {
    return list.map((t) => ({
        ...t,
        _domainLower: t.domain.toLowerCase(),
        _managerLower: t.tldManager.toLowerCase(),
        _typeLower: t.type.toLowerCase(),
        _statusLower: (t.status || "active").toLowerCase(),
    }));
}

let cachedFullIndex: IndexedTLD[] | null = null;
let fullIndexPromise: Promise<IndexedTLD[]> | null = null;

function loadFullTldIndex(): Promise<IndexedTLD[]> {
    if (cachedFullIndex) return Promise.resolve(cachedFullIndex);
    if (!fullIndexPromise) {
        fullIndexPromise = import("@/data/tlds").then((mod) => {
            cachedFullIndex = indexTlds(mod.tlds);
            return cachedFullIndex;
        });
    }
    return fullIndexPromise;
}

let cachedDomainHacksGen: ((q: string) => DomainHack[]) | null = null;

const SEARCH_FORM_WEBMCP_ATTRS: Record<string, string> = {
    toolname: "search_tlds",
    tooldescription: "Search 1,500+ IANA top-level domains by extension or registry manager, or perform live RDAP/WHOIS domain lookup",
};

const SEARCH_INPUT_WEBMCP_ATTRS: Record<string, string> = {
    toolparamdescription: "Top-level domain (e.g., .com, .id), domain name for live WHOIS (e.g., google.com), or keyword",
};

function isDomainQuery(q: string): boolean {
    const clean = cleanDomainInput(q);
    if (!clean.includes(".")) return false;
    const parts = clean.split(".").filter(Boolean);
    if (parts.length < 2) return false;
    const tldPart = parts[parts.length - 1];
    return tldPart.length >= 2;
}

function filterTlds(
    allTlds: IndexedTLD[],
    query: string,
    type: string,
    statusFilter: string,
    byExtensions: boolean,
    byManagers: boolean
): IndexedTLD[] {
    const trimmedQuery = query.trim().toLowerCase();
    const typeLower = type && type !== "all" ? type.toLowerCase() : "";
    const statusLower = statusFilter && statusFilter !== "all" ? statusFilter.toLowerCase() : "";
    const isExtensionOnly = trimmedQuery.startsWith(".") || (byExtensions && !byManagers);

    if (!trimmedQuery && !typeLower && !statusLower) {
        return allTlds;
    }

    const filtered = allTlds.filter((tld) => {
        if (typeLower && tld._typeLower !== typeLower) return false;
        if (statusLower && tld._statusLower !== statusLower) return false;

        if (trimmedQuery) {
            if (isExtensionOnly) {
                return tld._domainLower.includes(trimmedQuery);
            }
            if (byManagers) {
                return tld._managerLower.includes(trimmedQuery);
            }
            return (
                tld._domainLower.includes(trimmedQuery) ||
                tld._managerLower.includes(trimmedQuery)
            );
        }

        return true;
    });

    if (trimmedQuery) {
        filtered.sort((a, b) => {
            const aDom = a._domainLower;
            const bDom = b._domainLower;

            if (aDom === trimmedQuery && bDom !== trimmedQuery) return -1;
            if (bDom === trimmedQuery && aDom !== trimmedQuery) return 1;

            const aStarts = aDom.startsWith(trimmedQuery);
            const bStarts = bDom.startsWith(trimmedQuery);
            if (aStarts && !bStarts) return -1;
            if (!aStarts && bStarts) return 1;

            return aDom.length - bDom.length;
        });
    }

    return filtered;
}

interface SearchFormProps {
    initialTlds: TLD[];
    counts: TldCounts;
}

export function SearchForm({ initialTlds, counts }: SearchFormProps) {
    const [fullTlds, setFullTlds] = React.useState<IndexedTLD[] | null>(() => cachedFullIndex);
    const [query, setQuery] = React.useState("")
    const [type, setType] = React.useState("all")
    const [statusFilter, setStatusFilter] = React.useState("all")
    const [protocol, setProtocol] = React.useState<LookupProtocol>("auto")
    const [byExtensions, setByExtensions] = React.useState(false)
    const [byManagers, setByManagers] = React.useState(false)
    const [isLoading, setIsLoading] = React.useState(false)
    const [showAdvanced, setShowAdvanced] = React.useState(false)

    // Lookup / WHOIS / RDAP States
    const [isWhoisMode, setIsWhoisMode] = React.useState(false)
    const [whoisResult, setWhoisResult] = React.useState<DomainLookupResult | null>(null)
    const [whoisError, setWhoisError] = React.useState<string | null>(null)
    const [domainHacks, setDomainHacks] = React.useState<DomainHack[]>([])

    const indexedInitial = React.useMemo(() => indexTlds(initialTlds), [initialTlds]);

    const ensureFullIndexLoaded = React.useCallback(() => {
        if (fullTlds) return;
        loadFullTldIndex().then((loaded) => {
            setFullTlds(loaded);
        });
    }, [fullTlds]);

    // Preload the full TLD index during browser idle time after initial paint
    // so searching/scrolling is 0ms instant without blocking initial load.
    React.useEffect(() => {
        if (fullTlds) return;
        if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") {
            const id = window.requestIdleCallback(() => {
                ensureFullIndexLoaded();
            }, { timeout: 1500 });
            return () => window.cancelIdleCallback(id);
        }
        const timer = setTimeout(ensureFullIndexLoaded, 400);
        return () => clearTimeout(timer);
    }, [fullTlds, ensureFullIndexLoaded]);

    const trimmedQuery = query.trim();
    const isDomainSearch = isDomainQuery(trimmedQuery);
    const hasActiveFilters = type !== "all" || statusFilter !== "all" || protocol !== "auto" || byExtensions || byManagers;

    // Trigger immediate full index load if user searches or filters before idle preload finishes
    React.useEffect(() => {
        if ((trimmedQuery || hasActiveFilters || showAdvanced) && !fullTlds) {
            ensureFullIndexLoaded();
        }
    }, [trimmedQuery, hasActiveFilters, showAdvanced, fullTlds, ensureFullIndexLoaded]);

    const activeDataset = fullTlds || indexedInitial;

    const results = React.useMemo(() => {
        if (isDomainSearch) return [];
        return filterTlds(activeDataset, trimmedQuery, type, statusFilter, byExtensions, byManagers);
    }, [activeDataset, trimmedQuery, type, statusFilter, byExtensions, byManagers, isDomainSearch]);

    // Lazy-load domain-hacks generator only when the user actually enters a keyword
    React.useEffect(() => {
        if (isDomainSearch || !trimmedQuery || trimmedQuery.startsWith(".")) {
            setDomainHacks([]);
            return;
        }
        if (cachedDomainHacksGen) {
            setDomainHacks(cachedDomainHacksGen(trimmedQuery));
            return;
        }
        let cancelled = false;
        import("@/lib/domain-hacks").then((mod) => {
            cachedDomainHacksGen = mod.generateDomainHacks;
            if (!cancelled) {
                setDomainHacks(mod.generateDomainHacks(trimmedQuery));
            }
        });
        return () => {
            cancelled = true;
        };
    }, [trimmedQuery, isDomainSearch]);

    // Read initial query string on mount & popstate
    React.useEffect(() => {
        const syncFromUrl = () => {
            if (typeof window !== "undefined") {
                const params = new URLSearchParams(window.location.search);
                const urlQuery = params.get("domain") || params.get("q") || "";
                if (urlQuery) {
                    ensureFullIndexLoaded();
                }
                setQuery(urlQuery);
            }
        };

        syncFromUrl();
        if (typeof window !== "undefined") {
            window.addEventListener("popstate", syncFromUrl);
        }

        return () => {
            if (typeof window !== "undefined") {
                window.removeEventListener("popstate", syncFromUrl);
            }
        };
    }, [ensureFullIndexLoaded]);

    // Update page title dynamically for active search/lookup queries while keeping / statically prerendered
    React.useEffect(() => {
        if (typeof document === "undefined") return;
        document.title = trimmedQuery
            ? `Search results for "${trimmedQuery}" | TLD Finder`
            : "TLD Finder — Top-Level Domain Registry Directory & WHOIS Lookup";
    }, [trimmedQuery]);

    // WHOIS / RDAP async fetch & URL synchronization with race condition protection
    React.useEffect(() => {
        const trimmed = query.trim();

        if (isDomainQuery(trimmed)) {
            const targetDomain = cleanDomainInput(trimmed);
            setIsWhoisMode(true);
            setIsLoading(true);
            setWhoisResult(null);
            setWhoisError(null);

            if (typeof window !== "undefined") {
                const currentParams = new URLSearchParams(window.location.search);
                if (currentParams.get("domain") !== targetDomain) {
                    const newUrl = `${window.location.pathname}?domain=${encodeURIComponent(targetDomain)}`;
                    window.history.replaceState(null, "", newUrl);
                }
            }

            const controller = new AbortController();
            let isCancelled = false;

            const timer = setTimeout(async () => {
                try {
                    const res = await fetch(
                        `/api/whois?domain=${encodeURIComponent(targetDomain)}&protocol=${protocol}`,
                        { signal: controller.signal }
                    );
                    const data = await res.json();
                    if (isCancelled) return;
                    if (!res.ok) {
                        throw new Error(data.error || data.details || "Failed to query WHOIS/RDAP information");
                    }
                    if (cleanDomainInput(data.domain) === targetDomain) {
                        setWhoisResult(data as DomainLookupResult);
                    }
                } catch (err: unknown) {
                    if (isCancelled || (err instanceof Error && err.name === "AbortError")) return;
                    setWhoisError(getErrorMessage(err, "An unexpected error occurred during domain lookup."));
                } finally {
                    if (!isCancelled) {
                        setIsLoading(false);
                    }
                }
            }, 300);

            return () => {
                isCancelled = true;
                clearTimeout(timer);
                controller.abort();
            };
        }

        // Instant TLD Search Mode
        setIsWhoisMode(false);
        setWhoisResult(null);
        setWhoisError(null);
        setIsLoading(false);

        const urlTimer = setTimeout(() => {
            if (typeof window !== "undefined") {
                const currentParams = new URLSearchParams(window.location.search);
                let updated = false;

                if (currentParams.has("domain")) {
                    currentParams.delete("domain");
                    updated = true;
                }

                if (trimmed) {
                    if (currentParams.get("q") !== trimmed) {
                        currentParams.set("q", trimmed);
                        updated = true;
                    }
                } else if (currentParams.has("q")) {
                    currentParams.delete("q");
                    updated = true;
                }

                if (updated) {
                    const searchStr = currentParams.toString();
                    const newUrl = `${window.location.pathname}${searchStr ? `?${searchStr}` : ""}`;
                    window.history.replaceState(null, "", newUrl);
                }
            }
        }, 200);

        return () => clearTimeout(urlTimer);
    }, [query, protocol]);

    const handleSelectHack = React.useCallback((hackDomain: string) => {
        setQuery(hackDomain);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const displayMatchingCount = !fullTlds && !trimmedQuery && !hasActiveFilters ? counts.total : results.length;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4">
                {/* Material Design 3 Search Bar with WebMCP Form Annotations */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                    }}
                    action="/"
                    method="GET"
                    {...SEARCH_FORM_WEBMCP_ATTRS}
                    className="relative flex items-center bg-surface-container-high hover:bg-surface-container-highest transition-colors duration-200 ease-m3-emphasized rounded-full border border-outline-variant/60 shadow-elevation-1 focus-within:shadow-elevation-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 px-4 h-14 group"
                >
                    <MaterialIcon
                        name="search"
                        className="text-[22px] text-muted-foreground group-focus-within:text-primary transition-colors duration-200 ease-m3-standard flex-shrink-0 mr-3"
                    />

                    <input
                        id="tld-search-input"
                        name="q"
                        type="text"
                        {...SEARCH_INPUT_WEBMCP_ATTRS}
                        placeholder="Search TLD (e.g., .com), lookup domain (e.g., google.com), or keyword..."
                        className="w-full bg-transparent border-0 text-foreground placeholder:text-muted-foreground text-sm sm:text-base font-normal focus:outline-hidden focus:ring-0 shadow-none appearance-none"
                        value={query}
                        onFocus={ensureFullIndexLoaded}
                        onChange={(e) => setQuery(e.target.value)}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        aria-label="Search top-level domain or lookup domain"
                    />

                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-foreground/8 transition-colors duration-150 ease-m3-standard active:scale-90 cursor-pointer mr-1"
                            title="Clear search"
                            aria-label="Clear search query"
                        >
                            <MaterialIcon name="close" className="text-[18px]" />
                        </button>
                    )}

                    <div className="h-6 w-px bg-outline-variant/60 mx-1 flex-shrink-0" />

                    <Button
                        id="filter-toggle-button"
                        type="button"
                        variant={hasActiveFilters ? "default" : "ghost"}
                        size="icon-sm"
                        onClick={() => {
                            ensureFullIndexLoaded();
                            setShowAdvanced((prev) => !prev);
                        }}
                        className={`cursor-pointer rounded-full ml-1 transition-colors duration-200 ease-m3-standard active:scale-90 ${
                            hasActiveFilters
                                ? "bg-primary text-primary-foreground shadow-xs"
                                : "text-muted-foreground hover:text-foreground hover:bg-foreground/8"
                        }`}
                        title="Toggle filters & protocol settings"
                        aria-label="Toggle search filters and lookup protocol settings"
                    >
                        {showAdvanced ? (
                            <MaterialIcon name="filter_alt_off" className="text-[18px]" />
                        ) : (
                            <MaterialIcon name="tune" className="text-[18px]" />
                        )}
                    </Button>
                </form>

                {/* Domain Lookup Active M3 Notice Card */}
                {isDomainSearch && (
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-secondary-container text-on-secondary-container px-4 py-3 rounded-2xl animate-shared-axis-y text-xs shadow-xs">
                        <div className="flex items-center gap-2.5 font-mono">
                            <span className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
                            <span className="font-medium">
                                Domain Lookup Active: <strong className="font-bold text-foreground">"{trimmedQuery.replace(/^\.+/, "")}"</strong>
                            </span>
                        </div>

                        {/* M3 Segmented Buttons for Protocol Selection */}
                        <div className="flex items-center gap-1 bg-surface-container-lowest/80 dark:bg-surface-container-low p-1 rounded-full shadow-xs">
                            <button
                                type="button"
                                onClick={() => setProtocol("auto")}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ease-m3-standard active:scale-95 cursor-pointer ${
                                    protocol === "auto"
                                        ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                                }`}
                            >
                                Auto (RDAP preferred)
                            </button>
                            <button
                                type="button"
                                onClick={() => setProtocol("rdap")}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ease-m3-standard active:scale-95 cursor-pointer ${
                                    protocol === "rdap"
                                        ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                                }`}
                            >
                                ⚡ RDAP (JSON)
                            </button>
                            <button
                                type="button"
                                onClick={() => setProtocol("whois")}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200 ease-m3-standard active:scale-95 cursor-pointer ${
                                    protocol === "whois"
                                        ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                                }`}
                            >
                                📜 WHOIS (Port 43)
                            </button>
                        </div>
                    </div>
                )}

                {/* Filter Options Panel - lazy-loaded only when toggled open */}
                {showAdvanced && (
                    <SearchFilterPanel
                        type={type}
                        setType={setType}
                        statusFilter={statusFilter}
                        setStatusFilter={setStatusFilter}
                        protocol={protocol}
                        setProtocol={setProtocol}
                        byExtensions={byExtensions}
                        setByExtensions={setByExtensions}
                        byManagers={byManagers}
                        setByManagers={setByManagers}
                        isLoading={isLoading}
                        matchingCount={displayMatchingCount}
                        counts={counts}
                    />
                )}

                {/* Filter Chips & Count indicator */}
                {!isWhoisMode && (
                    <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-muted-foreground px-1 font-mono">
                        <div>
                            Showing <strong className="text-foreground">{isLoading ? "..." : displayMatchingCount}</strong> of{" "}
                            <strong className="text-foreground">{counts.total}</strong> TLDs
                        </div>
                        {hasActiveFilters && (
                            <div className="flex items-center gap-2 flex-wrap animate-fade-in">
                                {type !== "all" && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-sans font-medium border border-outline-variant/40 shadow-xs">
                                        Type: {type}
                                        <button type="button" onClick={() => setType("all")} className="hover:text-foreground cursor-pointer ml-0.5 text-xs">✕</button>
                                    </span>
                                )}
                                {statusFilter !== "all" && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-sans font-medium border border-outline-variant/40 shadow-xs capitalize">
                                        Status: {statusFilter}
                                        <button type="button" onClick={() => setStatusFilter("all")} className="hover:text-foreground cursor-pointer ml-0.5 text-xs">✕</button>
                                    </span>
                                )}
                                {byExtensions && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-sans font-medium border border-outline-variant/40 shadow-xs">
                                        Scope: Extensions
                                        <button type="button" onClick={() => setByExtensions(false)} className="hover:text-foreground cursor-pointer ml-0.5 text-xs">✕</button>
                                    </span>
                                )}
                                {byManagers && (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-sans font-medium border border-outline-variant/40 shadow-xs">
                                        Scope: Managers
                                        <button type="button" onClick={() => setByManagers(false)} className="hover:text-foreground cursor-pointer ml-0.5 text-xs">✕</button>
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setType("all");
                                        setStatusFilter("all");
                                        setProtocol("auto");
                                        setByExtensions(false);
                                        setByManagers(false);
                                    }}
                                    className="text-xs text-primary hover:underline font-medium cursor-pointer ml-1 font-sans"
                                >
                                    Reset filters
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Domain Hacks Section (lazy-loaded only when hacks exist) */}
            {domainHacks.length > 0 && (
                <DomainHacks
                    hacks={domainHacks}
                    query={trimmedQuery}
                    onSelectHack={handleSelectHack}
                />
            )}

            <TldList
                results={results}
                hasMoreFromIndex={!fullTlds && !trimmedQuery && !hasActiveFilters}
                onNeedFullList={ensureFullIndexLoaded}
                query={query}
                isLoading={isLoading}
                isWhoisMode={isWhoisMode}
                whoisResult={whoisResult}
                whoisError={whoisError}
            />
        </div>
    )
}
