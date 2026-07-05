import React from "react";

function SkeletonLoader({ type = "card", count = 1 }) {
  const items = Array.from({ length: count });

  if (type === "table") {
    return (
      <div className="space-y-4 w-full">
        {items.map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-4 bg-white dark:bg-dark-card border border-cream-dark/50 dark:border-dark-border/50 rounded-2xl animate-pulse"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-dark-border"></div>
              <div className="space-y-2">
                <div className="h-4 w-28 bg-gray-200 dark:bg-dark-border rounded-md"></div>
                <div className="h-3 w-16 bg-gray-200 dark:bg-dark-border rounded-md"></div>
              </div>
            </div>
            <div className="h-4 w-12 bg-gray-200 dark:bg-dark-border rounded-md"></div>
            <div className="h-8 w-20 bg-gray-200 dark:bg-dark-border rounded-xl"></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "list") {
    return (
      <div className="space-y-4 w-full">
        {items.map((_, i) => (
          <div
            key={i}
            className="p-5 bg-white dark:bg-dark-card border border-cream-dark/50 dark:border-dark-border/50 rounded-2xl space-y-3 animate-pulse"
          >
            <div className="h-5 w-1/3 bg-gray-200 dark:bg-dark-border rounded-md"></div>
            <div className="space-y-2">
              <div className="h-3 w-full bg-gray-200 dark:bg-dark-border rounded-md"></div>
              <div className="h-3 w-5/6 bg-gray-200 dark:bg-dark-border rounded-md"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default: Card Skeleton
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full">
      {items.map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-dark-card border border-cream-dark/50 dark:border-dark-border/50 rounded-3xl overflow-hidden p-4 space-y-4 animate-pulse"
        >
          {/* Image */}
          <div className="aspect-square bg-gray-200 dark:bg-dark-border rounded-2xl w-full"></div>
          {/* Title & Category */}
          <div className="space-y-2.5">
            <div className="h-3 w-1/4 bg-gray-200 dark:bg-dark-border rounded-md"></div>
            <div className="h-5 w-3/4 bg-gray-200 dark:bg-dark-border rounded-md"></div>
            <div className="h-3 w-full bg-gray-200 dark:bg-dark-border rounded-md"></div>
          </div>
          {/* Footer Pricing & Button */}
          <div className="flex items-center justify-between pt-3 border-t border-cream-dark/20 dark:border-dark-border/20">
            <div className="space-y-1">
              <div className="h-3 w-8 bg-gray-200 dark:bg-dark-border rounded-md"></div>
              <div className="h-5 w-14 bg-gray-200 dark:bg-dark-border rounded-md"></div>
            </div>
            <div className="w-10 h-10 bg-gray-200 dark:bg-dark-border rounded-xl"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default SkeletonLoader;