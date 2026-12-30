"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { Badge } from "@/components/ui/badge";
import { MaterialIcon } from "@/components/ui/material-icon";
import { AiRegistryPopover, type AiRegistryData } from "@/components/ai-registry-popover";
import { WhoisSkeleton } from "@/components/whois-skeleton";
import type { TLD } from "@/data/tlds";
import type { DomainLookupResult } from "@/lib/rdap";
import { getErrorMessage, normalizeTld } from "@/lib/utils";
import { useState, useEffect, useRef, useCallback } from "react";

const WhoisDisplay = dynamic(
    () => import("@/components/whois-display").then((m) => m.WhoisDisplay),
    { loading: () => <WhoisSkeleton /> }
);

interface TldListProps {
    results: TLD[];
    hasMoreFromIndex?: boolean;
    onNeedFullList?: () => void;
    query: string;
    isLoading: boolean;
    isWhoisMode?: boolean;
    whoisResult?: DomainLookupResult | null;
    whoisError?: string | null;
}

const TldSkeleton = () => (
    <div className="animate-pulse bg-surface-container-low rounded-2xl p-5 space-y-3 flex flex-col justify-between shadow-xs">
        <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
                <div className="h-6 w-20 sm:w-24 bg-muted-foreground/20 rounded-lg" />
                <div className="h-5 w-16 sm:w-20 bg-muted-foreground/15 rounded-full" />
            </div>
            <div className="h-6 w-16 bg-primary/15 rounded-full -mr-1 shrink-0" />
        </div>
        <div className="flex items-center justify-between min-h-8 pt-2 pb-0.5 border-t border-outline-variant/30">
            <div className="flex items-center min-w-0 flex-1 pr-2">
                <div className="h-4 w-3/5 sm:w-1/2 bg-muted-foreground/15 rounded-md" />
            </div>
            <div className="h-7 w-7 rounded-full bg-amber-500/15 -mr-1 shrink-0" />
        </div>
    </div>
);

function getBadgeStyles(type: string) {
    switch (type.toLowerCase()) {
        case "country-code":
            return "bg-m3-success-container text-m3-on-success-container border-m3-success/20";
        case "generic":
            return "bg-secondary-container text-on-secondary-container border-outline-variant/40";
        case "sponsored":
            return "bg-m3-tertiary-container text-m3-on-tertiary-container border-m3-tertiary/20";
        default:
            return "bg-secondary-container text-on-secondary-container border-outline-variant/40";
    }
}

export function TldList({
    results,
    hasMoreFromIndex = false,
    onNeedFullList,
    query,
    isLoading,
    isWhoisMode = false,
    whoisResult = null,
    whoisError = null,
}: TldListProps) {
    const BATCH_SIZE = 16;
    const [aiInfo, setAiInfo] = useState<Record<string, AiRegistryData>>({});
    const [pageCount, setPageCount] = useState(1);
    const observer = useRef<IntersectionObserver | null>(null);

    // Reset pagination when query, filter mode, or filtered list size resets
    useEffect(() => {
        setPageCount(1);
    }, [query, isWhoisMode]);

    const visibleTlds = results.slice(0, pageCount * BATCH_SIZE);
    const allItemsLoaded = !hasMoreFromIndex && visibleTlds.length >= results.length;

    const handleAIQuery = useCallback(async (tldManager: string, domain: string, type: string) => {
        let shouldFetch = false;
        setAiInfo((prev) => {
            const existing = prev[tldManager];
            if (existing && (existing.loading || (existing.text && !existing.error))) {
                return prev;
            }
            shouldFetch = true;
            return { ...prev, [tldManager]: { text: "", loading: true, error: null } };
        });

        if (!shouldFetch) return;

        try {
            const response = await fetch("/api/ai-info", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tldManager, domain, type }),
            });

            if (!response.ok) {
                throw new Error("Failed to fetch AI info");
            }

            const data = await response.json();
            setAiInfo((prev) => ({
                ...prev,
                [tldManager]: { text: data.aiInfo, loading: false, model: data.model, error: null },
            }));
        } catch (error: unknown) {
            console.error("Error fetching AI info:", error);
            setAiInfo((prev) => ({
                ...prev,
                [tldManager]: {
                    text: "",
                    loading: false,
                    error: getErrorMessage(error, "Unable to retrieve AI information at this time."),
                },
            }));
        }
    }, []);

    const loadMoreRef = useCallback(
        (node: HTMLDivElement | null) => {
            if (observer.current) {
                observer.current.disconnect();
                observer.current = null;
            }

            if (node && !allItemsLoaded) {
                observer.current = new IntersectionObserver(
                    (entries) => {
                        if (entries[0]?.isIntersecting) {
                            onNeedFullList?.();
                            setPageCount((prev) => prev + 1);
                        }
                    },
                    {
                        root: null,
                        rootMargin: "400px",
                        threshold: 0,
                    }
                );
                observer.current.observe(node);
            }
        },
        [allItemsLoaded, onNeedFullList]
    );

    if (isWhoisMode) {
        return (
            <WhoisDisplay
                result={whoisResult}
                error={whoisError}
                isLoading={isLoading}
                targetQuery={query}
            />
        );
    }

    if (isLoading && !visibleTlds.length) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <TldSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (!results.length) {
        const cleanQuery = query.trim();
        const hasDot = cleanQuery.includes(".");
        return (
            <div className="text-center text-muted-foreground py-10 space-y-4 max-w-md mx-auto animate-fade-in bg-surface-container-low rounded-3xl p-8 shadow-xs">
                <p className="text-lg font-bold text-foreground">No results found</p>
                {cleanQuery ? (
                    <>
                        <p className="text-sm leading-relaxed">
                            No top-level domain extensions or managers match{" "}
                            <span className="font-mono text-foreground font-semibold">"{cleanQuery}"</span>.
                        </p>
                        {!hasDot && (
                            <div className="text-xs rounded-2xl p-4 bg-surface-container-high text-left leading-relaxed shadow-xs">
                                <span className="font-bold text-primary">💡 Hint:</span> To perform a live WHOIS lookup on a domain name, make sure to type the full domain including its extension (for example, search{" "}
                                <span className="font-mono text-foreground font-semibold">google.com</span> instead of just{" "}
                                <span className="font-mono text-foreground font-semibold">google</span>).
                            </div>
                        )}
                    </>
                ) : (
                    <p className="text-sm">Try adjusting your search filters.</p>
                )}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleTlds.map((tld, idx) => {
                const cleanDomain = normalizeTld(tld.domain);
                const isRetired = tld.status?.toLowerCase() === "retired";
                return (
                    <div
                        key={tld.domain}
                        className={`m3-card-interactive ${idx >= 6 ? "m3-card-deferred" : ""} rounded-2xl p-5 space-y-3 group flex flex-col justify-between shadow-xs hover:shadow-elevation-1 ${
                            isRetired
                                ? "bg-surface-container-low/50 hover:bg-surface-container/70 opacity-70 hover:opacity-95"
                                : "bg-surface-container-low hover:bg-surface-container"
                        }`}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 flex-wrap">
                                <Link
                                    href={`/tld/${cleanDomain}`}
                                    prefetch={false}
                                    className="text-xl font-mono font-bold text-foreground hover:text-primary transition-colors duration-200 ease-m3-standard flex items-center gap-1"
                                >
                                    <span>{tld.domain}</span>
                                </Link>
                                <Badge
                                    variant="outline"
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium border-none ${getBadgeStyles(tld.type)}`}
                                >
                                    {tld.type}
                                </Badge>
                                {isRetired ? (
                                    <Badge
                                        variant="outline"
                                        className="rounded-full px-2.5 py-0.5 text-xs font-medium border-none bg-surface-container-highest text-muted-foreground/80 inline-flex items-center gap-1"
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60" />
                                        <span>Retired</span>
                                    </Badge>
                                ) : tld.status && tld.status !== "active" ? (
                                    <Badge
                                        variant="outline"
                                        className="rounded-full px-2.5 py-0.5 text-xs font-medium border-none bg-surface-container-high text-muted-foreground inline-flex items-center gap-1 capitalize"
                                    >
                                        <span>{tld.status}</span>
                                    </Badge>
                                ) : (
                                    <Badge
                                        variant="outline"
                                        className="rounded-full px-2.5 py-0.5 text-xs font-medium border-none bg-m3-success-container/70 text-m3-on-success-container inline-flex items-center gap-1"
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                        <span>Active</span>
                                    </Badge>
                                )}
                            </div>
                            <Link
                                href={`/tld/${cleanDomain}`}
                                prefetch={false}
                                className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 -mr-1 rounded-full text-xs font-semibold text-primary hover:bg-primary/10 transition-colors duration-200 ease-m3-standard group/btn active:scale-95 no-underline flex-shrink-0"
                            >
                                <span>Details</span>
                                <MaterialIcon
                                    name="arrow_forward"
                                    className="text-[16px] transition-transform duration-200 ease-m3-standard group-hover/btn:translate-x-0.5"
                                />
                            </Link>
                        </div>

                        <div className="flex items-center justify-between min-h-8 pt-2 pb-0.5 border-t border-surface-container-highest/60">
                            <div className="flex items-center min-w-0 flex-1 pr-2">
                                <span
                                    className={`text-sm block truncate leading-normal pr-1 ${
                                        tld.tldManager === "Not assigned"
                                            ? "italic text-muted-foreground/75"
                                            : "text-muted-foreground"
                                    }`}
                                    title={tld.tldManager}
                                >
                                    {tld.tldManager}
                                </span>
                            </div>
                            {tld.tldManager !== "Not assigned" ? (
                                <AiRegistryPopover
                                    tldManager={tld.tldManager}
                                    domain={tld.domain}
                                    type={tld.type}
                                    aiData={aiInfo[tld.tldManager]}
                                    onFetch={handleAIQuery}
                                    triggerClassName="-mr-1"
                                />
                            ) : (
                                <span className="h-7 w-7 -mr-1 shrink-0 pointer-events-none" aria-hidden="true" />
                            )}
                        </div>
                    </div>
                );
            })}
            {!allItemsLoaded && (
                <div ref={loadMoreRef} className="col-span-1 md:col-span-2 h-8 w-full pointer-events-none" aria-hidden="true" />
            )}
        </div>
    );
}
