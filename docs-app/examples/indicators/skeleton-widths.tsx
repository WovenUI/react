import { Skeleton } from '@wovenui/react/components/skeleton';

export default function SkeletonWidthsExample() {
  return (
    <>
      <Skeleton shape="text" width="25" />
      <Skeleton shape="text" width="50" />
      <Skeleton shape="text" width="75" />
      <Skeleton shape="text" width="full" />
    </>
  );
}
