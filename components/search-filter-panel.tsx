"use client";

import * as React from "react";
import type { TldCounts } from "@/data/tlds";
import type { LookupProtocol } from "@/lib/rdap";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MaterialIcon } from "@/components/ui/material-icon";

interface SearchFilterPanelProps {
    type: string;
    setType: (val: string) => void;
    statusFilter: string;
    setStatusFilter: (val: string) => void;
    protocol: LookupProtocol;
    setProtocol: (val: LookupProtocol) => void;
    byExtensions: boolean;
    setByExtensions: (val: boolean) => void;
    byManagers: boolean;
    setByManagers: (val: boolean) => void;
    isLoading: boolean;
    matchingCount: number;
    counts: TldCounts;
}

export function SearchFilterPanel({
    type,
    setType,
    statusFilter,
    setStatusFilter,
    protocol,
    setProtocol,
    byExtensions,
    setByExtensions,
    byManagers,
    setByManagers,
    isLoading,
    matchingCount,
    counts,
}: SearchFilterPanelProps) {
    return (
        <div className="rounded-3xl p-5 sm:p-6 bg-surface-container-low text-foreground shadow-elevation-1 animate-expand-container space-y-5 transition-all duration-300 ease-m3-emphasized">
            <div className="flex items-center justify-between border-b border-surface-container-highest/60 pb-3">
                <span className="text-sm font-bold text-foreground flex items-center gap-2">
                    <MaterialIcon name="tune" className="text-[18px] text-primary" /> Filter Options
                </span>
                <Badge variant="secondary" className="font-mono text-xs bg-secondary text-secondary-foreground">
                    {isLoading ? "Counting..." : `${matchingCount} TLDs matching`}
                </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                    <Label className="text-xs font-medium text-muted-foreground mb-2 block">TLD Type Filter</Label>
                    <Select value={type} onValueChange={setType}>
                        <SelectTrigger className="cursor-pointer w-full">
                            <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="cursor-pointer">All Types ({counts.total})</SelectItem>
                            <SelectItem value="generic" className="cursor-pointer">Generic ({counts.generic})</SelectItem>
                            <SelectItem value="country-code" className="cursor-pointer">Country Code ({counts.countryCode})</SelectItem>
                            <SelectItem value="sponsored" className="cursor-pointer">Sponsored ({counts.sponsored})</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <Label className="text-xs font-medium text-muted-foreground mb-2 block">Status Filter</Label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="cursor-pointer w-full">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all" className="cursor-pointer">All Statuses ({counts.total})</SelectItem>
                            <SelectItem value="active" className="cursor-pointer">Active Only ({counts.active})</SelectItem>
                            <SelectItem value="retired" className="cursor-pointer">Retired Only ({counts.retired})</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <Label className="text-xs font-medium text-muted-foreground mb-2 block">Lookup Protocol</Label>
                    <Select value={protocol} onValueChange={(val) => setProtocol(val as LookupProtocol)}>
                        <SelectTrigger className="cursor-pointer w-full">
                            <SelectValue placeholder="Protocol" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="auto" className="cursor-pointer">Auto (RDAP -&gt; WHOIS fallback)</SelectItem>
                            <SelectItem value="rdap" className="cursor-pointer">RDAP (Registration Data Access Protocol)</SelectItem>
                            <SelectItem value="whois" className="cursor-pointer">WHOIS (Traditional Port 43)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline-variant/40 text-xs">
                <div className="flex items-center space-x-5">
                    <span className="text-muted-foreground font-medium">Search Scope:</span>
                    <div className="flex items-center space-x-2 gap-1.5">
                        <Checkbox
                            id="byExtensions"
                            checked={byExtensions}
                            onCheckedChange={(checked) => setByExtensions(checked as boolean)}
                            className="cursor-pointer"
                        />
                        <Label htmlFor="byExtensions" className="cursor-pointer text-xs font-medium text-foreground">Extensions</Label>
                    </div>
                    <div className="flex items-center space-x-2 gap-1.5">
                        <Checkbox
                            id="byManagers"
                            checked={byManagers}
                            onCheckedChange={(checked) => setByManagers(checked as boolean)}
                            className="cursor-pointer"
                        />
                        <Label htmlFor="byManagers" className="cursor-pointer text-xs font-medium text-foreground">Managers</Label>
                    </div>
                </div>
            </div>
        </div>
    );
}
