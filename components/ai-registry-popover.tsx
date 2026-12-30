"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { MaterialIcon } from "@/components/ui/material-icon";
import { normalizeTld } from "@/lib/utils";

const AiRegistryPopoverPanel = dynamic(
    () => import("@/components/ai-registry-popover-panel").then((m) => m.AiRegistryPopoverPanel),
    { ssr: false }
);

export interface AiRegistryData {
    text: string;
    loading: boolean;
    model?: string;
    error?: string | null;
}

interface AiRegistryPopoverProps {
    tldManager: string;
    domain: string;
    type: string;
    aiData?: AiRegistryData;
    onFetch?: (tldManager: string, domain: string, type: string) => void;
    triggerClassName?: string;
    triggerSize?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
    sm: "h-7 w-7 p-1 text-amber-500 hover:bg-amber-500/10 active:scale-90",
    md: "h-8 w-8 p-1.5 text-amber-500 hover:bg-amber-500/10 active:scale-90",
    lg: "h-9 w-9 p-2 text-amber-500 hover:bg-amber-500/10 active:scale-90",
} as const;

export function AiRegistryPopover({
    tldManager,
    domain,
    type,
    aiData,
    onFetch,
    triggerClassName = "",
    triggerSize = "sm",
}: AiRegistryPopoverProps) {
    const [activated, setActivated] = useState(false);
    const [open, setOpen] = useState(false);

    const sizeClasses = SIZE_CLASSES[triggerSize];
    const cleanDomain = normalizeTld(domain);

    // Render only a lightweight trigger button until first click so Popover + MarkdownRenderer
    // are completely excluded from initial JS parse and hydration across all TLD cards.
    if (!activated) {
        return (
            <button
                type="button"
                aria-label={`Get Gemini AI Registry Insights for .${cleanDomain}`}
                title="Get Gemini AI Registry Insights"
                onClick={(e) => {
                    e.stopPropagation();
                    setActivated(true);
                    setOpen(true);
                }}
                className={`inline-flex items-center justify-center rounded-full transition-colors duration-200 ease-m3-standard cursor-pointer flex-shrink-0 ${sizeClasses} ${triggerClassName}`}
            >
                <MaterialIcon name="auto_awesome" className="text-[18px]" />
            </button>
        );
    }

    return (
        <AiRegistryPopoverPanel
            tldManager={tldManager}
            domain={domain}
            type={type}
            aiData={aiData}
            onFetch={onFetch}
            triggerClassName={triggerClassName}
            sizeClasses={sizeClasses}
            open={open}
            onOpenChange={setOpen}
        />
    );
}
