/**
 * Skeleton Component
 * Provides loading placeholder animations for better perceived performance
 * 
 * Usage:
 * - <Skeleton /> - default line skeleton
 * - <Skeleton variant="circle" /> - circular avatar skeleton
 * - <Skeleton variant="rect" height={200} /> - rectangular image skeleton
 * - <Skeleton count={3} /> - multiple lines
 */

interface SkeletonProps {
  /** Type of skeleton shape */
  variant?: 'text' | 'circle' | 'rect';
  /** Width of the skeleton (can be number for px or string for %, rem, etc.) */
  width?: number | string;
  /** Height of the skeleton (can be number for px or string for %, rem, etc.) */
  height?: number | string;
  /** Number of skeleton lines to render (only for text variant) */
  count?: number;
  /** Additional CSS classes */
  className?: string;
  /** Animation style */
  animation?: 'pulse' | 'wave' | 'none';
}

const Skeleton = ({
  variant = 'text',
  width,
  height,
  count = 1,
  className = '',
  animation = 'pulse',
}: SkeletonProps) => {
  const getAnimationClass = () => {
    switch (animation) {
      case 'pulse':
        return 'animate-pulse';
      case 'wave':
        return 'skeleton-wave';
      case 'none':
        return '';
      default:
        return 'animate-pulse';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'circle':
        return 'rounded-full';
      case 'rect':
        return 'rounded-lg';
      case 'text':
      default:
        return 'rounded';
    }
  };

  const getDefaultDimensions = () => {
    switch (variant) {
      case 'circle':
        return { width: width || 40, height: height || 40 };
      case 'rect':
        return { width: width || '100%', height: height || 200 };
      case 'text':
      default:
        return { width: width || '100%', height: height || 16 };
    }
  };

  const dimensions = getDefaultDimensions();

  const style: React.CSSProperties = {
    width: typeof dimensions.width === 'number' ? `${dimensions.width}px` : dimensions.width,
    height: typeof dimensions.height === 'number' ? `${dimensions.height}px` : dimensions.height,
  };

  const baseClasses = `bg-gray-200 dark:bg-gray-700 ${getAnimationClass()} ${getVariantClasses()} ${className}`;

  if (variant === 'text' && count > 1) {
    return (
      <div className="space-y-2" role="status" aria-label="Chargement...">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className={baseClasses}
            style={{
              ...style,
              // Make last line shorter for more natural look
              width: index === count - 1 ? '75%' : style.width,
            }}
          />
        ))}
        <span className="sr-only">Chargement...</span>
      </div>
    );
  }

  return (
    <div 
      className={baseClasses} 
      style={style} 
      role="status" 
      aria-label="Chargement..."
    >
      <span className="sr-only">Chargement...</span>
    </div>
  );
};

// Pre-built skeleton compositions for common use cases
export const CardSkeleton = ({ className = '' }: { className?: string }) => (
  <div className={`bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800 ${className}`}>
    <div className="flex items-center gap-4 mb-4">
      <Skeleton variant="circle" width={48} height={48} />
      <div className="flex-1">
        <Skeleton width="60%" height={16} className="mb-2" />
        <Skeleton width="40%" height={12} />
      </div>
    </div>
    <Skeleton count={3} />
  </div>
);

export const TableRowSkeleton = ({ columns = 4 }: { columns?: number }) => (
  <tr className="animate-pulse">
    {Array.from({ length: columns }).map((_, index) => (
      <td key={index} className="px-4 py-3">
        <Skeleton height={16} width={index === 0 ? '80%' : '60%'} />
      </td>
    ))}
  </tr>
);

export const StatCardSkeleton = () => (
  <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-100 dark:border-gray-800">
    <div className="flex items-center justify-between mb-2">
      <Skeleton variant="rect" width={40} height={40} />
      <Skeleton width={50} height={16} />
    </div>
    <Skeleton width="60%" height={28} className="mb-1" />
    <Skeleton width="40%" height={12} />
  </div>
);

export const ArticleCardSkeleton = () => (
  <div className="bg-white rounded-xl shadow-card overflow-hidden">
    <Skeleton variant="rect" height={200} className="rounded-none" />
    <div className="p-5">
      <div className="flex gap-3 mb-3">
        <Skeleton width={80} height={20} />
        <Skeleton width={100} height={20} />
      </div>
      <Skeleton height={24} className="mb-2" />
      <Skeleton count={2} height={14} />
      <div className="flex items-center gap-2 mt-4">
        <Skeleton variant="circle" width={32} height={32} />
        <Skeleton width={100} height={14} />
      </div>
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="flex items-center gap-4">
    <Skeleton variant="circle" width={64} height={64} />
    <div>
      <Skeleton width={150} height={20} className="mb-2" />
      <Skeleton width={100} height={14} />
    </div>
  </div>
);

export default Skeleton;
