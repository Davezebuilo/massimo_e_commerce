import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Section} from '@astryxdesign/core/Section';
import {listProducts} from '@/lib/api/catalog';
import type {Product} from '@/lib/types';
import {ProductCard} from '@/components/product/ProductCard';
import {ProductImage} from '@/components/product/ProductImage';

// Copy and images are placeholders until brand photography and campaign copy exist.

function Eyebrow({children}: {children: string}) {
  return (
    <Text type="label" color="secondary">
      {children.toUpperCase()}
    </Text>
  );
}

function Hero() {
  return (
    <Grid columns={{minWidth: 320, max: 2}} gap={8} align="center">
      <VStack gap={5}>
        <Eyebrow>The Holiday Edit</Eyebrow>
        <Heading level={1} type="display-1" textWrap="balance">
          Pieces made to be kept
        </Heading>
        <Text type="large" color="secondary" textWrap="pretty">
          Considered clothing and fine jewelry in black, ivory and gold, finished by hand and made to last
          past the season.
        </Text>
        <HStack gap={2} wrap="wrap">
          <Button label="Shop clothing" variant="primary" size="lg" href="/clothing" />
          <Button label="Shop jewelry" size="lg" href="/jewelry" />
        </HStack>
      </VStack>
      <ProductImage
        src="/placeholder/hero.svg"
        alt="Model wearing the linen column dress and herringbone chain"
        sizes="(min-width: 768px) 50vw, 100vw"
        isPriority
      />
    </Grid>
  );
}

const departments = [
  {href: '/clothing', label: 'Clothing', image: '/placeholder/dept-clothing.svg', note: 'Dresses, shirting and tailoring'},
  {href: '/jewelry', label: 'Jewelry', image: '/placeholder/dept-jewelry.svg', note: 'Chains, rings, hoops and bracelets'},
];

function Departments() {
  return (
    <Grid columns={{minWidth: 300, max: 2}} gap={6}>
      {departments.map((d) => (
        <ClickableCard key={d.href} href={d.href} label={`Shop ${d.label.toLowerCase()}`} variant="transparent" padding={0}>
          <VStack gap={3}>
            <ProductImage src={d.image} alt={`${d.label} collection`} ratio={1} sizes="(min-width: 768px) 50vw, 100vw" />
            <VStack gap={1}>
              <Heading level={2}>{d.label}</Heading>
              <Text color="secondary">{d.note}</Text>
            </VStack>
          </VStack>
        </ClickableCard>
      ))}
    </Grid>
  );
}

function ProductRow({eyebrow, title, href, products}: {eyebrow: string; title: string; href: string; products: Product[]}) {
  return (
    <VStack gap={6}>
      <HStack justify="between" align="end" wrap="wrap" gap={3}>
        <VStack gap={2}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <Heading level={2}>{title}</Heading>
        </VStack>
        <Button label="Shop all" href={href} />
      </HStack>
      <Grid columns={{minWidth: 150, max: 4}} columnGap={4} rowGap={8}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </Grid>
    </VStack>
  );
}

function Editorial() {
  return (
    <Section variant="muted" padding={0}>
      <Grid columns={{minWidth: 320, max: 2}} gap={0} align="center">
        <ProductImage
          src="/placeholder/editorial.svg"
          alt="Jewelry being finished by hand in the studio"
          ratio={4 / 3}
          sizes="(min-width: 768px) 50vw, 100vw"
        />
        <VStack gap={4} padding={10}>
          <Eyebrow>Our craft</Eyebrow>
          <Heading level={2}>Finished by hand, in small runs</Heading>
          <Text color="secondary" textWrap="pretty">
            Every chain is polished and checked before it leaves the studio, and every garment is cut in limited
            quantities, so what you buy stays rare.
          </Text>
          <HStack>
            <Button label="About Massimo" href="/pages/about" />
          </HStack>
        </VStack>
      </Grid>
    </Section>
  );
}

const services = [
  {title: 'Delivery worldwide', body: 'Nationwide across Nigeria and to over 40 countries.'},
  {title: 'Gift wrapping', body: 'Signature box and a handwritten note on request.'},
  {title: 'Easy returns', body: 'Return unworn pieces within 14 days of delivery.'},
];

function Services() {
  return (
    <Grid columns={{minWidth: 220, max: 3}} gap={6}>
      {services.map((s) => (
        <VStack key={s.title} gap={1}>
          <Text weight="medium">{s.title}</Text>
          <Text color="secondary">{s.body}</Text>
        </VStack>
      ))}
    </Grid>
  );
}

export default async function Home() {
  const [newIn, bestsellers] = await Promise.all([
    listProducts({tag: 'new', limit: 4}),
    listProducts({tag: 'bestseller', department: 'jewelry', limit: 4}),
  ]);
  return (
    <Layout height="auto" contentWidth={1280}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack gap={10} paddingBlock={6}>
          <Hero />
          <Departments />
          <ProductRow eyebrow="Just in" title="New arrivals" href="/collections/new" products={newIn} />
          <Editorial />
          <ProductRow eyebrow="Most loved" title="Jewelry bestsellers" href="/jewelry" products={bestsellers} />
          <Services />
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
