import type {Metadata} from 'next';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {listCollections} from '@/lib/api/catalog';
import {ProductImage} from '@/components/product/ProductImage';

export const metadata: Metadata = {title: 'Collections', description: 'Edits from the Massimo studio across clothing and jewelry.'};

export default async function CollectionsPage() {
  const collections = await listCollections();
  return (
    <Layout height="auto" contentWidth={1280}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={8} paddingBlock={6}>
          <VStack gap={2}>
            <Heading level={1} type="display-2">Collections</Heading>
            <Text color="secondary">Edits from the studio across clothing and jewelry.</Text>
          </VStack>
          <Grid columns={{minWidth: 260, max: 3}} gap={6}>
            {collections.map((c) => (
              <ClickableCard key={c.id} href={`/collections/${c.slug}`} label={c.name} variant="transparent" padding={0}>
                <VStack gap={3}>
                  <ProductImage src={c.image} alt={c.name} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                  <VStack gap={1}>
                    <Heading level={2}>{c.name}</Heading>
                    <Text color="secondary">{c.description}</Text>
                  </VStack>
                </VStack>
              </ClickableCard>
            ))}
          </Grid>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
