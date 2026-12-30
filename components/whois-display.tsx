"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { MaterialIcon } from "@/components/ui/material-icon";
import { WhoisSkeleton } from "@/components/whois-skeleton";
import type { DomainLookupResult } from "@/lib/rdap";
import { cleanDomainInput } from "@/lib/utils";

function formatDate(dateStr: string | null) {
    if (!dateStr) return "N/A";
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    } catch {
        return dateStr;
    }
}

function createGoogleCalendarUrl(domainName: string, expiryDateStr: string | null, registrar?: string): string {
    let datesParam = "";

    if (expiryDateStr) {
        const d = new Date(expiryDateStr);
        if (!isNaN(d.getTime())) {
            const reminderRef = new Date(d.getTime() - 30 * 24 * 60 * 60 * 1000);
            const formatter = new Intl.DateTimeFormat("en-US", {
                timeZone: "Asia/Jakarta",
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
            });
            const parts = formatter.formatToParts(reminderRef);
            const year = Number(parts.find((p) => p.type === "year")?.value);
            const month = Number(parts.find((p) => p.type === "month")?.value);
            const day = Number(parts.find((p) => p.type === "day")?.value);

            const startDate = new Date(Date.UTC(year, month - 1, day, 2, 0, 0));
            const endDate = new Date(Date.UTC(year, month - 1, day, 3, 0, 0));

            const startStr = startDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
            const endStr = endDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

            datesParam = `${startStr}/${endStr}`;
        }
    }

    const title = `${domainName} Expiration Reminder (30 Days Before)`;
    let details = `Reminder: Domain ${domainName} is scheduled to expire on ${expiryDateStr || "the expiry date"} (in 30 days).\nScheduled for 09:00 AM WIB (GMT+7).`;
    if (registrar) {
        details += `\nRegistrar: ${registrar}`;
    }

    const params = new URLSearchParams({
        action: "TEMPLATE",
        text: title,
        details,
    });

    if (datesParam) {
        params.append("dates", datesParam);
    }

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export interface WhoisDisplayProps {
    result: DomainLookupResult | null;
    error: string | null;
    isLoading: boolean;
    targetQuery?: string;
    fallbackDomain?: string;
}

export function WhoisDisplay({
    result,
    error,
    isLoading,
    targetQuery,
    fallbackDomain,
}: WhoisDisplayProps) {
    const [activeTab, setActiveTab] = useState<"summary" | "raw">("summary");
    const [copied, setCopied] = useState(false);

    if (isLoading) {
        return <WhoisSkeleton />;
    }

    if (error) {
        return (
            <div className="bg-m3-error-container/30 rounded-3xl p-6 sm:p-8 space-y-3 text-center shadow-xs animate-fade-in">
                <div className="h-12 w-12 rounded-full bg-m3-error-container text-m3-on-error-container flex items-center justify-center mx-auto">
                    <MaterialIcon name="error" className="text-[24px] text-destructive" />
                </div>
                <h3 className="text-lg font-bold text-foreground">Lookup Failed</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">{error}</p>
            </div>
        );
    }

    if (!result) return <WhoisSkeleton />;

    const cleanTarget = targetQuery ? cleanDomainInput(targetQuery) : "";
    const cleanResultDomain = result.domain ? cleanDomainInput(result.domain) : "";

    if (cleanTarget && cleanResultDomain && cleanResultDomain !== cleanTarget) {
        return <WhoisSkeleton />;
    }

    const {
        domain: rawDomain,
        isRegistered,
        parsed,
        raw,
        protocol = "whois",
        fallbackFromRdap = false,
    } = result;
    const domain = rawDomain || fallbackDomain || "";
    const isRdap = protocol === "rdap";

    const copyToClipboard = () => {
        if (!raw) return;
        navigator.clipboard.writeText(raw);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!isRegistered) {
        return (
            <div className="bg-primary-container/40 rounded-3xl p-8 sm:p-10 text-center space-y-6 animate-fade-in relative overflow-hidden shadow-elevation-1 transition-all duration-300">
                <div className="h-16 w-16 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center mx-auto shadow-xs">
                    <MaterialIcon name="verified_user" className="text-[32px] text-primary" />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2.5 flex-wrap">
                        <h3 className="text-3xl font-mono font-extrabold tracking-tight text-m3-success">
                            {domain}
                        </h3>
                        <Badge variant="success" className="text-xs px-3 py-0.5 rounded-full font-mono">
                            {isRdap ? "⚡ RDAP" : "📜 WHOIS"}
                        </Badge>
                    </div>
                    <p className="text-2xl font-bold text-foreground">
                        Domain is Available!
                    </p>
                    <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed">
                        This domain name is currently unregistered ({isRdap ? "Verified via RESTful RDAP protocol 404" : "Verified via WHOIS lookup"}). You can register it at any major domain registrar.
                    </p>
                </div>

                <div className="pt-2">
                    <a
                        href={`https://www.domainesia.com/domain/?domain=${domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-medium px-8 py-3 rounded-full hover:shadow-elevation-2 active:shadow-elevation-1 transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 cursor-pointer shadow-elevation-1"
                    >
                        <span>Register Domain</span>
                        <MaterialIcon name="open_in_new" className="text-[18px]" />
                    </a>
                </div>
            </div>
        );
    }

    const expiryDate = parsed.expiryDate ? new Date(parsed.expiryDate) : null;
    const isDateValid = expiryDate && !isNaN(expiryDate.getTime());
    let daysRemaining: number | null = null;
    if (isDateValid) {
        const diffTime = expiryDate.getTime() - Date.now();
        daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Registered Domain Status Hero Card */}
            <div className="bg-surface-container-high rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-elevation-1 transition-all duration-300">
                <div className="space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-foreground">{domain}</h3>
                        <Badge variant="tertiary" className="rounded-full px-3 py-1 font-semibold text-xs">
                            Registered
                        </Badge>
                        <Badge variant="secondary" className="text-xs px-3 py-1 font-mono rounded-full">
                            {isRdap ? "⚡ RDAP" : "📜 WHOIS (Port 43)"}
                        </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                        Managed by <strong className="font-semibold text-foreground">{parsed.registrar || "Unknown Registrar"}</strong>
                        {fallbackFromRdap && (
                            <span className="text-xs font-mono bg-tertiary-container text-on-tertiary-container px-2 py-0.5 rounded-full">
                                RDAP fallback
                            </span>
                        )}
                    </p>
                </div>

                {daysRemaining !== null && (
                    <div className="flex flex-col items-start md:items-end justify-center bg-surface-container-low/80 dark:bg-surface-container p-4 rounded-2xl">
                        <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                            Time to Expiry
                        </div>

                        <div className="flex items-center gap-2.5 mt-1">
                            {isDateValid && (
                                <div className="order-2 md:order-1">
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <a
                                                    href={createGoogleCalendarUrl(domain, parsed.expiryDate, parsed.registrar || undefined)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 cursor-pointer shadow-xs"
                                                    aria-label={`Add ${domain} 30-day expiration reminder to Google Calendar`}
                                                >
                                                    <MaterialIcon name="event" className="text-[16px]" />
                                                    <span>Remind Me</span>
                                                </a>
                                            </TooltipTrigger>
                                            <TooltipContent side="top">
                                                <p>Add 30-day expiry reminder for {domain} to Google Calendar</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>
                            )}
                            <div className={`text-xl font-bold font-mono order-1 md:order-2 ${daysRemaining < 90 ? "text-destructive font-black" : "text-primary"}`}>
                                {daysRemaining > 0 ? `${daysRemaining} days left` : "Expired"}
                            </div>
                        </div>
                        <div className="text-xs text-muted-foreground font-normal mt-1">
                            Expires on {formatDate(parsed.expiryDate)}
                        </div>
                    </div>
                )}
            </div>

            {/* M3 Segmented Navigation Tabs */}
            <div className="flex border-b border-surface-container-highest gap-6">
                <button
                    type="button"
                    onClick={() => setActiveTab("summary")}
                    className={`pb-3 text-sm font-semibold transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] relative cursor-pointer ${
                        activeTab === "summary"
                            ? "text-primary border-b-2 border-primary"
                            : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <span className="flex items-center gap-2">
                        <MaterialIcon name="description" className="text-[18px]" /> Structured Summary
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("raw")}
                    className={`pb-3 text-sm font-semibold transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] relative cursor-pointer ${
                        activeTab === "raw"
                            ? "text-primary border-b-2 border-primary"
                            : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <span className="flex items-center gap-2">
                        <MaterialIcon name="terminal" className="text-[18px]" /> {isRdap ? "Raw RDAP JSON" : "Raw WHOIS Record"}
                    </span>
                </button>
            </div>

            {/* Summary View */}
            {activeTab === "summary" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                    {/* Dates Card */}
                    <div className="bg-surface-container-low rounded-2xl p-5 space-y-4 shadow-xs">
                        <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                            <MaterialIcon name="event" className="text-[18px] text-primary" /> Important Dates
                        </h4>
                        <div className="grid grid-cols-2 gap-2.5 text-xs">
                            <div className="text-muted-foreground font-medium">Registered:</div>
                            <div className="font-semibold text-foreground">{formatDate(parsed.createdDate)}</div>

                            <div className="text-muted-foreground font-medium">Expires:</div>
                            <div className="font-semibold text-foreground">{formatDate(parsed.expiryDate)}</div>

                            <div className="text-muted-foreground font-medium">Last Updated:</div>
                            <div className="font-semibold text-foreground">{formatDate(parsed.updatedDate)}</div>
                        </div>
                    </div>

                    {/* Registry Operator/Details Card */}
                    <div className="bg-surface-container-low rounded-2xl p-5 space-y-4 shadow-xs">
                        <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                            <MaterialIcon name="language" className="text-[18px] text-primary" /> Registrar &amp; Domain Status
                        </h4>
                        <div className="grid grid-cols-2 gap-2.5 text-xs">
                            <div className="text-muted-foreground font-medium">Registrar:</div>
                            <div className="font-semibold text-foreground truncate" title={parsed.registrar || "N/A"}>
                                {parsed.registrar || "N/A"}
                            </div>

                            <div className="text-muted-foreground font-medium">Domain Status:</div>
                            <div className="font-medium text-foreground space-y-1">
                                {parsed.status && parsed.status.length > 0 ? (
                                    parsed.status.slice(0, 3).map((st: string, idx: number) => {
                                        const cleanSt = st.split(" ")[0] || st;
                                        return (
                                            <Badge key={idx} variant="outline" className="text-[10px] py-0.5 px-2 rounded-md capitalize block w-fit truncate border-none bg-surface-container-high" title={st}>
                                                {cleanSt.toLowerCase()}
                                            </Badge>
                                        );
                                    })
                                ) : (
                                    <span>N/A</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* RDAP Entities Card if present */}
                    {parsed.entities && parsed.entities.length > 0 && (
                        <div className="bg-surface-container-low rounded-2xl p-5 space-y-3.5 md:col-span-2 shadow-xs">
                            <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                                <MaterialIcon name="auto_awesome" className="text-[18px] text-primary" /> RDAP Contact Entities
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {parsed.entities.map((ent: { role: string; name: string }, idx: number) => (
                                    <Badge key={idx} variant="secondary" className="font-mono text-xs px-3 py-1 rounded-full border-none flex items-center gap-1.5">
                                        <span className="text-primary font-bold uppercase text-[10px]">{ent.role}:</span>
                                        <span>{ent.name}</span>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Name Servers Card */}
                    {parsed.nameServers && parsed.nameServers.length > 0 && (
                        <div className="bg-surface-container-low rounded-2xl p-5 space-y-3.5 md:col-span-2 shadow-xs">
                            <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                                <MaterialIcon name="language" className="text-[18px] text-primary" /> DNS Nameservers
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {parsed.nameServers.map((ns: string, idx: number) => (
                                    <Badge key={idx} variant="secondary" className="font-mono text-xs px-3 py-1 rounded-lg bg-surface-container-high text-foreground border-none">
                                        {ns.toLowerCase()}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Raw Terminal / JSON View */}
            {activeTab === "raw" && (
                <div className="space-y-3 animate-fade-in">
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground font-mono">
                            {isRdap ? "RESTful RDAP JSON payload" : "whois -h query output"}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={copyToClipboard}
                            className="rounded-full text-xs h-8 gap-1.5 border-none bg-surface-container-low transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] active:scale-95 cursor-pointer shadow-xs"
                        >
                            {copied ? (
                                <>
                                    <MaterialIcon name="check" className="text-[16px] text-primary" />
                                    <span>Copied!</span>
                                </>
                            ) : (
                                <>
                                    <MaterialIcon name="content_copy" className="text-[16px]" />
                                    <span>Copy Record</span>
                                </>
                            )}
                        </Button>
                    </div>
                    <pre className="bg-surface-container-lowest dark:bg-black/60 text-foreground rounded-2xl p-5 font-mono text-xs leading-relaxed overflow-x-auto overflow-y-auto max-h-[450px] shadow-elevation-1 custom-scrollbar">
                        {raw || "No raw lookup records found."}
                    </pre>
                </div>
            )}
        </div>
    );
}
