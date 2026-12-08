import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';

type Props = {title: string; description?: string; actions?: React.ReactNode; width?: number; children: React.ReactNode};

/** Standard admin page frame: title row with actions, then content. */
export function AdminPage({title, description, actions, width = 1200, children}: Props) {
  return (
    <Layout height="auto" contentWidth={width}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={6}>
          <HStack justify="between" align="end" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Heading level={1}>{title}</Heading>
              {description && <Text color="secondary">{description}</Text>}
            </VStack>
            {actions}
          </HStack>
          {children}
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
