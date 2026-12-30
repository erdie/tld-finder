"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MaterialIcon } from "@/components/ui/material-icon";
import { Button } from "@/components/ui/button";
import { WhoisSkeleton } from "@/components/whois-skeleton";
import type { DomainLookupResult, LookupProtocol } from "@/lib/rdap";
import { getErrorMessage } from "@/lib/utils";

const WhoisDisplay = dynamic(
    () => import("@/components/whois-display").then((m) => m.WhoisDisplay),
    { loading: () => <WhoisSkeleton /> }
);

interface TldDetailClientProps {
    domain: string;
    whoisServer: string | null;
    rdapServer: string | null;
}

export function TldDetailClient({ domain, whoisServer, rdapServer }: TldDetailClientProps) {
    const [subdomain, setSubdomain] = useState("");
    const [protocol, setProtocol] = useState<LookupProtocol>("auto");
    const [isLoading, setIsLoading] = useState(false);
    const [whoisResult, setWhoisResult] = useState<DomainLookupResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [copiedText, setCopiedText] = useState<string | null>(null);

    const formWebMcpAttrs: Record<string, string> = {
        toolname: "lookup_domain_whois_rdap",
        tooldescription: `Lookup live WHOIS and RDAP registration status and expiration date for any domain under .${domain}`,
    };

    const inputWebMcpAttrs: Record<string, string> = {
        toolparamdescription: `Subdomain or full domain name to check under .${domain} (e.g. brand)`,
    };

    const fullDomain = subdomain.trim()
        ? (subdomain.includes(".") ? subdomain : `${subdomain}.${domain}`)
        : `example.${domain}`;

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedText(text);
        setTimeout(() => setCopiedText(null), 2000);
    };

    const handleLookup = async (e: React.FormEvent) => {
        e.preventDefault();
        const target = subdomain.trim()
            ? (subdomain.includes(".") ? subdomain : `${subdomain}.${domain}`)
            : `example.${domain}`;

        setIsLoading(true);
        setError(null);
        setWhoisResult(null);

        try {
            const res = await fetch(`/api/whois?domain=${encodeURIComponent(target)}&protocol=${protocol}`);
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || data.details || "Failed to perform WHOIS lookup");
            }
            setWhoisResult(data as DomainLookupResult);
        } catch (err: unknown) {
            setError(getErrorMessage(err, "An unexpected error occurred during domain lookup."));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* M3 Quick Copy Assist Chips Bar */}
            {(whoisServer || rdapServer) && (
                <div className="flex flex-wrap items-center gap-2.5 bg-surface-container-low rounded-2xl p-4 shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1.5">
                        <MaterialIcon name="auto_awesome" className="text-[16px] text-primary" />
                        Quick Copy:
                    </span>
                    {whoisServer && (
                        <button
                            type="button"
                            onClick={() => handleCopy(whoisServer)}
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-xs font-mono transition-colors duration-200 ease-m3-standard active:scale-95 text-foreground cursor-pointer shadow-xs"
                            title="Copy WHOIS Server"
                        >
                            <span>WHOIS: {whoisServer}</span>
                            {copiedText === whoisServer ? (
                                <MaterialIcon name="check" className="text-[16px] text-primary" />
                            ) : (
                                <MaterialIcon name="content_copy" className="text-[16px] text-muted-foreground" />
                            )}
                        </button>
                    )}
                    {rdapServer && (
                        <button
                            type="button"
                            onClick={() => handleCopy(rdapServer)}
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-xs font-mono transition-colors duration-200 ease-m3-standard active:scale-95 text-foreground cursor-pointer shadow-xs"
                            title="Copy RDAP Endpoint URL"
                        >
                            <span>RDAP Endpoint</span>
                            {copiedText === rdapServer ? (
                                <MaterialIcon name="check" className="text-[16px] text-primary" />
                            ) : (
                                <MaterialIcon name="content_copy" className="text-[16px] text-muted-foreground" />
                            )}
                        </button>
                    )}
                </div>
            )}

            {/* Live Domain Availability & WHOIS Interactive Section - M3 Elevated Card */}
            <div className="bg-surface-container-low rounded-3xl p-6 sm:p-7 shadow-elevation-1 space-y-6 transition-colors duration-300 ease-m3-emphasized">
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <div className="p-2 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                                <MaterialIcon name="language" className="text-[20px]" />
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                                Live WHOIS &amp; Availability Checker
                            </h3>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground">
                            Check real-time registration status or inspect full WHOIS &amp; RDAP records for any{" "}
                            <span className="font-mono font-semibold text-foreground">.{domain}</span> domain.
                        </p>
                    </div>

                    {/* M3 Segmented Protocol Selector */}
                    <div className="inline-flex items-center bg-surface-container-high p-1 rounded-full shadow-xs">
                        <button
                            type="button"
                            onClick={() => setProtocol("auto")}
                            className={`px-3 py-1 text-xs rounded-full font-medium transition-colors duration-200 ease-m3-standard active:scale-95 cursor-pointer ${
                                protocol === "auto"
                                    ? "bg-secondary text-secondary-foreground shadow-xs font-bold"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            Auto
                        </button>
                        <button
                            type="button"
                            onClick={() => setProtocol("rdap")}
                            className={`px-3 py-1 text-xs rounded-full font-medium transition-colors duration-200 ease-m3-standard active:scale-95 cursor-pointer ${
                                protocol === "rdap"
                                    ? "bg-secondary text-secondary-foreground shadow-xs font-bold"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            ⚡ RDAP
                        </button>
                        <button
                            type="button"
                            onClick={() => setProtocol("whois")}
                            className={`px-3 py-1 text-xs rounded-full font-medium transition-colors duration-200 ease-m3-standard active:scale-95 cursor-pointer ${
                                protocol === "whois"
                                    ? "bg-secondary text-secondary-foreground shadow-xs font-bold"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            📜 WHOIS
                        </button>
                    </div>
                </div>

                {/* M3 Search Input Form */}
                <form
                    onSubmit={handleLookup}
                    {...formWebMcpAttrs}
                    className="flex flex-col sm:flex-row gap-3"
                >
                    <div className="relative flex-1 group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors duration-200 ease-m3-standard pointer-events-none flex items-center justify-center">
                            <MaterialIcon name="search" className="text-[20px]" />
                        </div>
                        <input
                            name="domain"
                            type="text"
                            {...inputWebMcpAttrs}
                            placeholder={`e.g. brand (checks brand.${domain})`}
                            value={subdomain}
                            onChange={(e) => setSubdomain(e.target.value)}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            className="w-full pl-12 pr-20 h-13 rounded-full border border-outline/40 bg-surface-container-lowest dark:bg-surface-container-high text-foreground font-mono text-sm focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 ease-m3-emphasized shadow-xs"
                        />
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                            {subdomain && (
                                <button
                                    type="button"
                                    onClick={() => setSubdomain("")}
                                    className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-colors duration-150 ease-m3-standard active:scale-90 cursor-pointer"
                                    aria-label="Clear input"
                                >
                                    <MaterialIcon name="close" className="text-[16px]" />
                                </button>
                            )}
                            <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                                .{domain}
                            </span>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="h-13 px-8 bg-primary text-primary-foreground font-medium rounded-full shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-0 transition-all duration-200 ease-m3-standard active:scale-95 flex-shrink-0 cursor-pointer"
                    >
                        {isLoading ? (
                            <span className="inline-flex items-center gap-2">
                                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                                <span>Checking...</span>
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-2">
                                <MaterialIcon name="search" className="text-[18px]" />
                                <span>Check Status</span>
                            </span>
                        )}
                    </Button>
                </form>

                {/* Results / Loading / Error Display (lazy-loaded on first lookup) */}
                {(isLoading || error || whoisResult) && (
                    <div className="pt-4 border-t border-outline-variant/40">
                        <WhoisDisplay
                            result={whoisResult}
                            error={error}
                            isLoading={isLoading}
                            fallbackDomain={fullDomain}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
