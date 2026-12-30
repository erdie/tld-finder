import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function normalizeTld(input: string): string {
    return input.trim().toLowerCase().replace(/^\.+/, "")
}

export function cleanDomainInput(input: string): string {
    return input
        .trim()
        .replace(/^(https?:\/\/)?(www\.)?/, "")
        .replace(/^\.+/, "")
        .replace(/\/.*$/, "")
        .toLowerCase()
}

export function getErrorMessage(error: unknown, fallback = "An unexpected error occurred"): string {
    if (error instanceof Error && error.message) return error.message
    const str = String(error ?? "").trim()
    return str || fallback
}

