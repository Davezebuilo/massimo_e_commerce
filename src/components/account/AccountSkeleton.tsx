import {VStack} from '@astryxdesign/core/Stack';
import {Skeleton} from '@astryxdesign/core/Skeleton';

export function AccountSkeleton() {
  return (
    <VStack gap={4}>
      <Skeleton height={48} width={320} />
      <Skeleton height={72} />
      <Skeleton height={72} index={1} />
    </VStack>
  );
}
