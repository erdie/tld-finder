"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { MaterialIcon } from "@/components/ui/material-icon"

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme()

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}
            className="relative rounded-full hover:bg-foreground/8 active:bg-foreground/12 transition-colors duration-200 ease-[cubic-bezier(0.2,0,0,1)] active:scale-90 cursor-pointer overflow-hidden"
            aria-label="Toggle light/dark theme"
            title="Toggle light/dark theme"
        >
            <MaterialIcon
                name="light_mode"
                className="transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] text-[22px] text-amber-500 rotate-0 scale-100 opacity-100 dark:rotate-90 dark:scale-0 dark:opacity-0"
            />
            <MaterialIcon
                name="dark_mode"
                className="absolute transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] text-[22px] text-primary -rotate-90 scale-0 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100"
            />
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}
