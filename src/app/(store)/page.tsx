import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Section} from '@astryxdesign/core/Section';
import {Card} from '@astryxdesign/core/Card';
import {Link} from '@astryxdesign/core/Link';
import {listProducts} from '@/lib/api/catalog';
import type {Product} from '@/lib/types';
import {ProductGrid} from '@/components/product/ProductGrid';
import {ProductImage} from '@/components/product/ProductImage';
import {HeroCarousel, type HeroSlide} from '@/components/home/HeroCarousel';
import {HairlineFigure} from '@/components/home/HairlineFigure';

// Copy and images are placeholders until brand photography and campaign copy exist.

function Eyebrow({children, isAccent}: {children: string; isAccent?: boolean}) {
  return (
    <Text type="supporting" color={isAccent ? 'accent' : 'secondary'}>
      {children}
    </Text>
  );
}

// Campaign images for the hero slideshow (at most five).
const heroSlides: HeroSlide[] = [
  {src: '/images/hero.jpg', alt: 'Model with a hand across her face, wearing layered gold necklaces and bracelets'},
  {src: '/images/hero-2.jpg', alt: 'Close portrait with stacked gold chains and pendants'},
  {src: '/images/hero-3.jpg', alt: 'Model in a cream linen shirt and shorts in soft window light'},
  {src: '/images/hero-4.jpg', alt: 'Back of a model with gold rings on both hands'},
  {src: '/images/hero-5.jpg', alt: 'Model leaning on a stone pillar beside clay vases, wearing gold jewelry'},
];

function Hero() {
  return (
    <Grid columns={{minWidth: 320, max: 2}} gap={8} align="center">
      <VStack gap={5}>
        <Eyebrow isAccent>The Holiday Edit</Eyebrow>
        <Heading level={1} type="display-1" textWrap="balance">
          Pieces made to be kept
        </Heading>
        <Text type="large" weight="normal" color="secondary" textWrap="pretty">
          Clothing and fine jewelry chosen to wear for years, not a season.
        </Text>
        <HStack gap={2} wrap="wrap">
          <Button label="Shop clothing" variant="primary" size="lg" href="/clothing" />
          <Button label="Shop jewelry" size="lg" href="/jewelry" />
        </HStack>
      </VStack>
      <HeroCarousel slides={heroSlides} />
    </Grid>
  );
}

const departments = [
  {href: '/clothing', label: 'Clothing', image: '/images/dept-clothing.jpg', note: 'Dresses, tailoring, knitwear and outerwear'},
  {href: '/jewelry', label: 'Jewelry', image: '/images/dept-jewelry.jpg', note: 'Necklaces, rings, earrings and bracelets'},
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
      <ProductGrid products={products} />
    </VStack>
  );
}

// The one dark band on the page: the theme's ink Section variant, ivory type, a gold eyebrow.

function Editorial() {
  return (
    <Section variant="ink" padding={0}>
      <Grid columns={{minWidth: 320, max: 2}} gap={0} align="center">
        <ProductImage
          src="/images/editorial.jpg"
          alt="The Massimo studio"
          ratio={4 / 3}
          sizes="(min-width: 768px) 50vw, 100vw"
        />
        <VStack gap={4} padding={10}>
          <Text type="supporting" color="ink-accent">The studio</Text>
          <Heading level={2} type="display-2" color="inherit">Fewer pieces, chosen with care</Heading>
          <Text color="ink-secondary" textWrap="pretty">
            Every piece earns its place: clothes cut to be worn often and for years, and jewelry you reach
            for every day or keep for the evenings that matter.
          </Text>
          <Link href="/pages/about" color="inherit" hasUnderline>
            About Massimo
          </Link>
        </VStack>
      </Grid>
    </Section>
  );
}

// Each service has a Hairline line figure (public/hairline) that answers the pointer.
const services = [
  {figure: 'route', title: 'Delivery', body: 'Across Nigeria, with express shipping abroad.', label: 'A rider carrying a parcel along a path to a front door'},
  {figure: 'unwrap', title: 'Gift wrapping', body: 'Signature box and a handwritten note on request.', label: 'A gift box tied with a ribbon and bow'},
  {figure: 'lane', title: 'Easy returns', body: 'Return unworn pieces within 14 days of delivery.', label: 'An open box with a folded shirt on a lane of fourteen days'},
];

function Services() {
  return (
    <Grid columns={{minWidth: 220, max: 3}} gap={6}>
      {services.map((s) => (
        <VStack key={s.figure} gap={4}>
          <Card variant="muted" padding={4}>
            <HairlineFigure name={s.figure} label={s.label} />
          </Card>
          <VStack gap={1}>
            <Text weight="medium">{s.title}</Text>
            <Text color="secondary">{s.body}</Text>
          </VStack>
        </VStack>
      ))}
    </Grid>
  );
}

export default async function Home() {
  const [newIn, bestsellers] = await Promise.all([
    listProducts({tag: 'new', limit: 8}),
    listProducts({tag: 'bestseller', department: 'jewelry', limit: 8}),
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
