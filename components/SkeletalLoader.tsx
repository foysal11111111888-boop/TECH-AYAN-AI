
import React from 'react';

const SkeletalLoader: React.FC = () => {
  return (
    <div className="relative aspect-square bg-gray-700 rounded-lg overflow-hidden animate-pulse">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-600 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
    </div>
  );
};

export const SkeletalGrid: React.FC<{ count?: number }> = ({ count = 1 }) => {
    return (
        <>
            {Array.from({ length: count }).map((_, index) => (
                <SkeletalLoader key={index} />
            ))}
        </>
    );
};
