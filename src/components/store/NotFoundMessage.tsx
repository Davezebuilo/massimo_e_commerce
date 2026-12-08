import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';

export function NotFoundMessage() {
  return (
    <Layout height="auto" contentWidth={640}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={5} paddingBlock={10}>
          <Text type="supporting" color="secondary">Page not found</Text>
          <Heading level={1} type="display-2">We couldn’t find that page</Heading>
          <Text color="secondary">It may have moved, or the piece may no longer be available.</Text>
          <HStack gap={2} wrap="wrap">
            <Button label="Shop clothing" variant="primary" href="/clothing" />
            <Button label="Shop jewelry" href="/jewelry" />
            <Button label="Search" variant="ghost" href="/search" />
          </HStack>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
