export function WhoisSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            {/* Status Hero Card Skeleton */}
            <div className="bg-surface-container-low rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3.5">
                        <div className="h-14 w-14 rounded-full bg-muted-foreground/20 shrink-0" />
                        <div className="space-y-2">
                            <div className="h-7 w-48 bg-muted-foreground/20 rounded-xl" />
                            <div className="h-4 w-32 bg-muted-foreground/15 rounded-md" />
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-24 bg-muted-foreground/15 rounded-full" />
                        <div className="h-8 w-28 bg-muted-foreground/15 rounded-full" />
                    </div>
                </div>
                <div className="h-11 w-full bg-muted-foreground/10 rounded-2xl" />
            </div>

            {/* Details 4-grid skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="bg-surface-container-low rounded-2xl p-5 space-y-3 shadow-xs">
                        <div className="flex items-center justify-between">
                            <div className="h-4 w-28 bg-muted-foreground/20 rounded-md" />
                            <div className="h-4 w-4 bg-muted-foreground/15 rounded-full" />
                        </div>
                        <div className="h-6 w-4/5 bg-muted-foreground/15 rounded-lg" />
                        <div className="h-3 w-1/2 bg-muted-foreground/10 rounded-md" />
                    </div>
                ))}
            </div>

            {/* Nameservers & Raw tabs Skeleton */}
            <div className="bg-surface-container-low rounded-2xl p-5 space-y-3 shadow-xs">
                <div className="h-4 w-36 bg-muted-foreground/20 rounded-md" />
                <div className="flex flex-wrap gap-2">
                    <div className="h-6 w-32 bg-muted-foreground/15 rounded-md" />
                    <div className="h-6 w-36 bg-muted-foreground/15 rounded-md" />
                    <div className="h-6 w-28 bg-muted-foreground/15 rounded-md" />
                </div>
            </div>
        </div>
    );
}
