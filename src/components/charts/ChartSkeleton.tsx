'use client';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface ChartSkeletonProps {
  height?: number;
  color?: 'emerald' | 'amber' | 'indigo';
}

export function ChartSkeleton({ height = 280, color = 'emerald' }: ChartSkeletonProps) {
  const gradients = {
    emerald: 'from-emerald-500/10',
    amber: 'from-amber-500/10',
    indigo: 'from-indigo-500/10',
  };

  return (
    <Card className={`border-border/40 bg-gradient-to-br ${gradients[color]} to-transparent backdrop-blur-sm overflow-hidden`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="w-2 h-2 rounded-full" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div 
          className="w-full flex items-end justify-between gap-1 px-4"
          style={{ height: `${height}px` }}
        >
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 bg-muted/30 rounded-t animate-pulse"
              style={{
                height: `${20 + Math.random() * 60}%`,
                animationDelay: `${i * 50}ms`,
              }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
