import { Skeleton } from '@wovenui/react/components/skeleton';

export default function SkeletonComposedExample() {
  return (
    <div className="flex col gap-3" aria-busy="true">
      <span className="sr-only">Loading</span>
      <div className="woven-row">
        <Skeleton shape="circle" />
        <Skeleton shape="text" width="50" />
      </div>
      <Skeleton lines={2} />
    </div>
  );
}
