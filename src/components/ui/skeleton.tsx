import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn("animate-pulse rounded-md bg-slate-200", className)}
            {...props}
        />
    );
}

export function SidebarSkeleton() {
    return (
        <div className="space-y-4 p-2">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-3/4" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function MessageSkeleton() {
    return (
        <div className="flex flex-col gap-6 p-4">
            {[...Array(5)].map((_, i) => (
                <div
                    key={i}
                    className={cn(
                        "flex flex-col gap-2 max-w-[70%]",
                        i % 2 === 0 ? "self-start" : "self-end items-end"
                    )}
                >
                    <Skeleton className="h-10 w-[200px] rounded-2xl" />
                    <Skeleton className="h-3 w-16" />
                </div>
            ))}
        </div>
    );
}
