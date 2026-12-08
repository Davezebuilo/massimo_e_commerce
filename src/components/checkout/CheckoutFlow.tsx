'use client';

import {useState, useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Banner} from '@astryxdesign/core/Banner';
import {Divider} from '@astryxdesign/core/Divider';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {FormLayout} from '@astryxdesign/core/FormLayout';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {Selector} from '@astryxdesign/core/Selector';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {RadioList, RadioListItem} from '@astryxdesign/core/RadioList';
import {Step, Stepper} from '@astryxdesign/core/Stepper';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {countries, nigerianStates} from '@/config/regions';
import {
  addressSchema,
  contactSchema,
  fieldErrors,
  GIFT_MESSAGE_MAX,
  orderTotals,
  shippingOptions,
} from '@/lib/checkout';
import {formatMoney} from '@/lib/money';
import type {Money, ShippingRates} from '@/lib/settings';
import {subtotal as bagSubtotal} from '@/lib/bag';
import {useCurrency} from '@/lib/useCurrency';
import {clearBag, useBagItems} from '@/lib/stores/bag';
import {placeOrder} from '@/lib/api/checkout';
import {OrderSummary} from './OrderSummary';

const STEPS = ['Details', 'Delivery', 'Review'] as const;

type Address = {fullName: string; line1: string; line2: string; city: string; state: string; postcode: string; country: string};

export function CheckoutFlow({shipping: rates, giftWrapFee}: {shipping: ShippingRates; giftWrapFee: Money}) {
  const router = useRouter();
  const currency = useCurrency();
  const {items, isLoading} = useBagItems();
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [serverError, setServerError] = useState<{message: string; fields?: Record<string, string>} | null>(null);
  const [isPlacing, startPlacing] = useTransition();
  // Below two columns the summary goes first, collapsed, so the total stays one tap away.
  const isTwoColumn = useMediaQuery('(min-width: 800px)');

  const [contact, setContact] = useState({email: '', phone: ''});
  const [address, setAddress] = useState<Address>({fullName: '', line1: '', line2: '', city: '', state: '', postcode: '', country: 'NG'});
  const [shippingId, setShippingId] = useState('');
  const [gift, setGift] = useState({wrap: false, message: ''});

  // Everything below is derived on each render, so the summary never disagrees with the form.
  const isNigeria = address.country === 'NG';
  const sub = bagSubtotal(items, currency);
  const options = shippingOptions(address.country, isNigeria ? address.state || undefined : undefined, currency, sub.amount, rates);
  const hasAddressForRates = !isNigeria || !!address.state;
  const shipping = options.find((o) => o.id === shippingId) ?? (hasAddressForRates ? options[0] : undefined);
  const totals = orderTotals(sub.amount, shipping, gift.wrap, currency, giftWrapFee);
  const blocked = items.find((i) => i.stock < i.quantity || i.prices[currency] === undefined);

  const addressInput = {
    ...address,
    line2: address.line2 || undefined,
    state: isNigeria ? address.state : address.state || undefined,
    postcode: address.postcode || undefined,
  };
  const detailsErrors = {
    ...Object.fromEntries(Object.entries(contactParse()).map(([k, v]) => [`contact.${k}`, v])),
    ...Object.fromEntries(Object.entries(addressParse()).map(([k, v]) => [`address.${k}`, v])),
  };
  function contactParse() {
    const r = contactSchema.safeParse(contact);
    return r.success ? {} : fieldErrors(r.error);
  }
  function addressParse() {
    const r = addressSchema.safeParse(addressInput);
    return r.success ? {} : fieldErrors(r.error);
  }
  const deliveryErrors: Record<string, string> = {};
  if (!shipping) deliveryErrors.shippingOptionId = 'Choose a delivery option.';
  if (gift.message.length > GIFT_MESSAGE_MAX) deliveryErrors['gift.message'] = `Keep the note under ${GIFT_MESSAGE_MAX} characters.`;
  const stepErrors = [detailsErrors, deliveryErrors, {}][step];

  const error = (path: string) => {
    const message = serverError?.fields?.[path] ?? (showErrors ? stepErrors[path] : undefined);
    return message ? {type: 'error' as const, message} : undefined;
  };

  const next = () => {
    if (Object.keys(stepErrors).length > 0) return setShowErrors(true);
    setShowErrors(false);
    setStep((s) => s + 1);
  };

  const submit = () =>
    startPlacing(async () => {
      setServerError(null);
      const result = await placeOrder({
        contact,
        address: addressInput,
        shippingOptionId: shipping?.id ?? '',
        gift: {wrap: gift.wrap, message: gift.message || undefined},
        currency,
        lines: items.map(({productId, variantId, quantity}) => ({productId, variantId, quantity})),
      });
      if (!result.ok) {
        setServerError({message: result.message, fields: result.fields});
        return;
      }
      clearBag();
      router.push(`/checkout/confirmation/${result.orderId}`);
    });

  if (isLoading && items.length === 0) return <Skeleton height={480} />;
  if (items.length === 0) {
    return (
      <EmptyState
        title="Your bag is empty"
        description="Add a piece or two before checking out."
        actions={<Button label="Continue shopping" href="/" />}
      />
    );
  }

  const summary = (
    <OrderSummary
      currency={currency}
      lines={items.map((i) => ({
        key: i.variantId,
        name: i.name,
        optionLabel: i.optionLabel,
        quantity: i.quantity,
        lineTotal: (i.prices[currency] ?? 0) * i.quantity,
        image: i.image,
      }))}
      subtotal={totals.subtotal}
      shipping={shipping ? totals.shipping : null}
      giftWrap={totals.giftWrap}
      total={totals.total}
    />
  );

  return (
    <Grid columns={{minWidth: 340, max: 2}} gap={10} align="start">
      {!isTwoColumn && (
        <Collapsible defaultIsOpen={false} trigger={<Text weight="medium">{`Order summary · ${formatMoney(totals.total, currency)}`}</Text>}>
          {summary}
        </Collapsible>
      )}
      <VStack gap={8}>
        <Stepper activeStep={step} onStepClick={(i) => i < step && setStep(i)} label="Checkout progress">
          {STEPS.map((label, i) => (
            <Step key={label} step={i} label={label} />
          ))}
        </Stepper>

        {blocked && (
          <Banner
            status="warning"
            title="Your bag needs a change"
            description={`${blocked.name} (${blocked.optionLabel}) isn’t available in that quantity or currency.`}
            endContent={<Button label="Review bag" size="sm" href="/cart" />}
            collapsible={false}
          />
        )}

        {step === 0 && (
          <VStack gap={8}>
            <VStack gap={4}>
              <Heading level={2}>Contact</Heading>
              <Text color="secondary">Checking out as a guest. You can create an account after your order.</Text>
              <FormLayout defaultOptionality="required">
                <TextInput label="Email" type="email" autoComplete="email" value={contact.email} onChange={(email) => setContact({...contact, email})} status={error('contact.email')} />
                <TextInput label="Phone" type="tel" autoComplete="tel" description="For the courier only." value={contact.phone} onChange={(phone) => setContact({...contact, phone})} status={error('contact.phone')} />
              </FormLayout>
            </VStack>
            <VStack gap={4}>
              <Heading level={2}>Delivery address</Heading>
              <FormLayout defaultOptionality="required">
                <Selector
                  label="Country"
                  hasSearch
                  options={countries.map((c) => ({value: c.code, label: c.name}))}
                  value={address.country}
                  onChange={(country) => {
                    setAddress({...address, country: country ?? 'NG', state: ''});
                    setShippingId('');
                  }}
                  status={error('address.country')}
                />
                <TextInput label="Full name" autoComplete="name" value={address.fullName} onChange={(fullName) => setAddress({...address, fullName})} status={error('address.fullName')} />
                <TextInput label="Street address" autoComplete="address-line1" value={address.line1} onChange={(line1) => setAddress({...address, line1})} status={error('address.line1')} />
                <TextInput label="Apartment, suite or landmark" isOptional autoComplete="address-line2" value={address.line2} onChange={(line2) => setAddress({...address, line2})} />
                <TextInput label="City" autoComplete="address-level2" value={address.city} onChange={(city) => setAddress({...address, city})} status={error('address.city')} />
                {isNigeria ? (
                  <Selector
                    label="State"
                    hasSearch
                    placeholder="Choose a state"
                    options={[...nigerianStates]}
                    value={address.state || undefined}
                    onChange={(state) => {
                      setAddress({...address, state: state ?? ''});
                      setShippingId('');
                    }}
                    status={error('address.state')}
                  />
                ) : (
                  <TextInput label="State, province or region" isOptional autoComplete="address-level1" value={address.state} onChange={(state) => setAddress({...address, state})} />
                )}
                <TextInput
                  label="Postcode"
                  isOptional={isNigeria}
                  autoComplete="postal-code"
                  value={address.postcode}
                  onChange={(postcode) => setAddress({...address, postcode})}
                  status={error('address.postcode')}
                />
              </FormLayout>
            </VStack>
          </VStack>
        )}

        {step === 1 && (
          <VStack gap={8}>
            <RadioList label="Delivery option" value={shipping?.id ?? ''} onChange={setShippingId} status={error('shippingOptionId')}>
              {options.map((o) => (
                <RadioListItem
                  key={o.id}
                  value={o.id}
                  label={o.label}
                  description={o.window}
                  endContent={<Text>{o.amount === 0 ? 'Free' : formatMoney(o.amount, currency)}</Text>}
                />
              ))}
            </RadioList>
            <VStack gap={4}>
              <Heading level={2}>Gift options</Heading>
              <CheckboxInput
                label="Gift wrap this order"
                description={`Signature box and ribbon, ${formatMoney(giftWrapFee[currency], currency)}. Prices are left off the packing slip.`}
                value={gift.wrap}
                onChange={(wrap) => setGift({...gift, wrap})}
              />
              <TextArea
                label="Gift note"
                isOptional
                description="Handwritten on a card and tucked inside."
                maxLength={GIFT_MESSAGE_MAX}
                rows={3}
                value={gift.message}
                onChange={(message) => setGift({...gift, message})}
                status={error('gift.message')}
              />
            </VStack>
          </VStack>
        )}

        {step === 2 && (
          <VStack gap={6}>
            <Banner
              status="info"
              title="Test checkout"
              description="Payment isn’t connected yet, so placing this order records it without charging anything."
              collapsible={false}
            />
            <ReviewBlock title="Contact" onEdit={() => setStep(0)} lines={[contact.email, contact.phone]} />
            <ReviewBlock
              title="Deliver to"
              onEdit={() => setStep(0)}
              lines={[
                address.fullName,
                [address.line1, address.line2].filter(Boolean).join(', '),
                [address.city, address.state, address.postcode].filter(Boolean).join(', '),
                countries.find((c) => c.code === address.country)?.name ?? address.country,
              ]}
            />
            <ReviewBlock
              title="Delivery"
              onEdit={() => setStep(1)}
              lines={[
                shipping ? `${shipping.label} · ${shipping.window}` : '',
                gift.wrap ? 'Gift wrapped' : '',
                gift.message ? `Note: “${gift.message}”` : '',
              ]}
            />
            {serverError && <Banner status="error" title="We couldn’t place your order" description={serverError.message} collapsible={false} />}
          </VStack>
        )}

        <Divider />
        <HStack gap={2}>
          {step > 0 && <Button label="Back" onClick={() => setStep((s) => s - 1)} isDisabled={isPlacing} />}
          <StackItem size="fill">
            {step < STEPS.length - 1 ? (
              <Button label="Continue" variant="primary" width="100%" onClick={next} />
            ) : (
              <Button
                label={`Place order · ${formatMoney(totals.total, currency)}`}
                variant="primary"
                width="100%"
                isLoading={isPlacing}
                isDisabled={!!blocked || !sub.isComplete}
                onClick={submit}
              />
            )}
          </StackItem>
        </HStack>
      </VStack>

      {isTwoColumn && summary}
    </Grid>
  );
}

function ReviewBlock({title, lines, onEdit}: {title: string; lines: string[]; onEdit: () => void}) {
  return (
    <HStack justify="between" align="start" gap={4}>
      <VStack gap={1}>
        <Text weight="medium">{title}</Text>
        {lines.filter(Boolean).map((l) => (
          <Text key={l} color="secondary">{l}</Text>
        ))}
      </VStack>
      <Button label="Edit" variant="ghost" size="sm" onClick={onEdit} />
    </HStack>
  );
}
