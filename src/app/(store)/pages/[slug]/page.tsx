import {Suspense} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Banner} from '@astryxdesign/core/Banner';
import {Divider} from '@astryxdesign/core/Divider';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {Table} from '@astryxdesign/core/Table';
import {contactDetails, contentPages, sizeCharts, type ContentPage} from '@/config/pages';
import {shippingOptions} from '@/lib/checkout';
import {getSettings} from '@/lib/api/settings';
import type {StoreSettings} from '@/lib/settings';
import type {Currency} from '@/config/site';
import {formatMoney} from '@/lib/money';

type Props = PageProps<'/pages/[slug]'>;

export function generateStaticParams() {
  return contentPages.map((p) => ({slug: p.slug}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params;
  const page = contentPages.find((p) => p.slug === slug);
  return page ? {title: page.title, description: page.intro} : {};
}

function Chart({chart, label}: {chart: {columns: string[]; rows: string[][]}; label: string}) {
  const data = chart.rows.map((r, i) => ({id: String(i), ...Object.fromEntries(chart.columns.map((c, j) => [c, r[j]]))}));
  return (
    <VStack gap={3}>
      <Heading level={2}>{label}</Heading>
      <Table data={data} columns={chart.columns.map((c) => ({key: c, header: c}))} idKey="id" density="compact" />
    </VStack>
  );
}

/** Delivery prices come from the same rules checkout charges, so this page can't drift from them. */
function DeliveryRates({settings}: {settings: StoreSettings}) {
  const r = settings.shipping;
  const fmt = (n: number) => (n === 0 ? 'Free' : formatMoney(n, 'NGN'));
  const [lagos, sameDay] = shippingOptions('NG', 'Lagos', 'NGN', 0, r);
  const [lagosFree] = shippingOptions('NG', 'Lagos', 'NGN', Number.MAX_SAFE_INTEGER, r);
  const [nigeria] = shippingOptions('NG', 'Kano', 'NGN', 0, r);
  const intl = (c: Currency) => formatMoney(shippingOptions('GB', undefined, c, 0, r)[0].amount, c);
  const rows = [
    {id: '1', zone: 'Lagos', option: `${lagos.label} (${lagos.window})`, price: `${fmt(lagos.amount)} · ${fmt(lagosFree.amount)} over ${formatMoney(r.lagosFreeOver.NGN, 'NGN')}`},
    {id: '2', zone: 'Lagos', option: `${sameDay.label} (${sameDay.window})`, price: fmt(sameDay.amount)},
    {id: '3', zone: 'Rest of Nigeria', option: `${nigeria.label} (${nigeria.window})`, price: fmt(nigeria.amount)},
    {id: '4', zone: 'International', option: 'Express (5–10 working days)', price: settings.currencies.map(intl).join(' · ')},
  ];
  return (
    <VStack gap={3}>
      <Heading level={2}>Delivery</Heading>
      <Table
        data={rows}
        columns={[
          {key: 'zone', header: 'Where'},
          {key: 'option', header: 'Option'},
          {key: 'price', header: 'Price'},
        ]}
        idKey="id"
        density="compact"
      />
      <Text color="secondary">Gift wrapping is {formatMoney(settings.giftWrapFee.NGN, 'NGN')} per order, chosen at checkout.</Text>
    </VStack>
  );
}

function Contact() {
  const c = contactDetails;
  return (
    <VStack gap={4}>
      <VStack gap={1}>
        <Text weight="medium">Email</Text>
        <Link href={`mailto:${c.email}`}>{c.email}</Link>
      </VStack>
      <VStack gap={1}>
        <Text weight="medium">Phone and WhatsApp</Text>
        <Link href={`tel:${c.phone.replace(/\s/g, '')}`}>{c.phone}</Link>
        <Link href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`} isExternalLink>
          Message us on WhatsApp
        </Link>
      </VStack>
      <VStack gap={1}>
        <Text weight="medium">Hours</Text>
        <Text color="secondary">{c.hours}</Text>
        <Text color="secondary">{c.studio}</Text>
      </VStack>
      <Text color="secondary">
        Asking about an order? Have your order number ready, or <Link href="/orders/track">track it here</Link>.
      </Text>
    </VStack>
  );
}

function PageBody({page, settings}: {page: ContentPage; settings: StoreSettings}) {
  return (
    <VStack gap={8}>
      <VStack gap={3}>
        <Heading level={1} type="display-2">{page.title}</Heading>
        <Text type="large" color="secondary" textWrap="pretty">{page.intro}</Text>
      </VStack>
      {page.isPlaceholderLegal && (
        <Banner status="warning" title="Placeholder text" description="This page needs reviewed legal text before the store launches." collapsible={false} />
      )}
      {page.slug === 'shipping-returns' && <DeliveryRates settings={settings} />}
      {page.slug === 'size-guide' && (
        <>
          <Chart chart={sizeCharts.clothing} label="Clothing (cm)" />
          <Chart chart={sizeCharts.rings} label="Rings" />
        </>
      )}
      {page.slug === 'contact' && <Contact />}
      {page.sections.map((s) => (
        <VStack key={s.heading} gap={2}>
          <Divider />
          <Heading level={2}>{s.heading}</Heading>
          {s.paragraphs.map((p) => (
            <Text key={p} as="p" textWrap="pretty">{p}</Text>
          ))}
        </VStack>
      ))}
    </VStack>
  );
}

async function Content({params}: Pick<Props, 'params'>) {
  const {slug} = await params;
  const page = contentPages.find((p) => p.slug === slug);
  if (!page) notFound();
  return <PageBody page={page} settings={await getSettings()} />;
}

export default function InfoPage({params}: Props) {
  return (
    <Layout height="auto" contentWidth={720}>
      <LayoutContent isScrollable={false} padding={6}>
        <VStack paddingBlock={6}>
          <Suspense fallback={<Skeleton height={320} />}>
            <Content params={params} />
          </Suspense>
        </VStack>
      </LayoutContent>
    </Layout>
  );
}
