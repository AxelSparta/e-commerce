import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BentoGridProps {
  children: ReactNode;
  className?: string;
}

interface BentoItemProps {
  title: string;
  href: string;
  className?: string;
  children?: ReactNode; // For future icons or images
  span?: string; // e.g., "col-span-1 row-span-1"
}

export const BentoGrid = ({ children, className }: BentoGridProps) => {
  return (
    <div
      className={cn(
        "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 auto-rows-[minmax(180px,auto)] gap-4",
        className
      )}
    >
      {children}
    </div>
  );
};

export const BentoItem = ({
  title,
  href,
  className,
  children,
  span = "col-span-1 row-span-1",
}: BentoItemProps) => {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex flex-col justify-end p-6 rounded-3xl overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-xl",
        "bg-linear-to-br from-white/10 to-white/5 border border-white/10 backdrop-blur-sm",
        "dark:from-zinc-800/50 dark:to-zinc-900/50 dark:border-white/5",
        span,
        className
      )}
    >
      <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/0 to-transparent opacity-60 transition-opacity group-hover:opacity-80" />
      
      {children}
      <div className="relative z-10">
        <h3 className="text-xl font-bold text-white tracking-tight mt-2">
          {title}
        </h3>
      </div>
      
      {/* Decorative gradient blob */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-colors" />
    </Link>
  );
};
