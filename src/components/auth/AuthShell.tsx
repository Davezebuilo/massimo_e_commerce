import {Suspense} from 'react';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {ProductImage} from '@/components/product/ProductImage';

type Props = {title: string; intro: string; children: React.ReactNode};

/** Editorial image beside a narrow form; the image drops away on phones. */
export function AuthShell({title, intro, children}: Props) {
  return (
    <Layout height="auto" contentWidth={1100}>
      <LayoutContent isScrollable={false} padding={6}>
        <Grid columns={{minWidth: 320, max: 2}} gap={10} align="center">
          <VStack gap={6} paddingBlock={6} maxWidth={420}>
            <VStack gap={2}>
              <Heading level={1} type="display-2">{title}</Heading>
              <Text color="secondary">{intro}</Text>
            </VStack>
            {/* Forms read ?next= / ?token= with useSearchParams, which needs a Suspense boundary. */}
            <Suspense fallback={<Skeleton height={240} />}>{children}</Suspense>
          </VStack>
          <ProductImage src="/placeholder/editorial.svg" alt="Massimo studio" ratio={4 / 5} sizes="(min-width: 768px) 50vw, 0px" />
        </Grid>
      </LayoutContent>
    </Layout>
  );
}
