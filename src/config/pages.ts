// Placeholder copy for the information pages. Replace with the owner's final text
// (and lawyer-reviewed Privacy and Terms) before launch.

export type ContentSection = {heading: string; paragraphs: string[]};
export type ContentPage = {slug: string; title: string; intro: string; sections: ContentSection[]; isPlaceholderLegal?: boolean};

export const contactDetails = {
  email: 'hello@massimoapparel.example',
  phone: '+234 800 000 0000',
  whatsapp: '+234 800 000 0000',
  hours: 'Monday to Saturday, 9am to 6pm (WAT)',
  studio: 'Studio visits by appointment in Lagos',
};

export const contentPages: ContentPage[] = [
  {
    slug: 'about',
    title: 'About Massimo',
    intro: 'Clothing and fine jewelry, made in small runs and finished by hand.',
    sections: [
      {heading: 'How we work', paragraphs: ['Every piece starts in our studio. We cut clothing in limited quantities and polish each chain and ring by hand before it leaves us, so what you wear stays rare.']},
      {heading: 'Materials', paragraphs: ['Jewelry is made in 18k gold vermeil and solid sterling silver. Clothing is cut from washed linen, cotton poplin and fine merino chosen for how they wear over time.']},
      {heading: 'Made to be kept', paragraphs: ['We design fewer pieces, better. If something needs care or repair, write to us and we will help.']},
    ],
  },
  {
    slug: 'shipping-returns',
    title: 'Shipping & Returns',
    intro: 'Delivery across Nigeria and to over 40 countries, with easy returns on unworn pieces.',
    sections: [
      {heading: 'Processing', paragraphs: ['Orders placed before 12pm on a working day are prepared the same day. You will receive an email with tracking when your order ships.']},
      {heading: 'Returns', paragraphs: ['Return unworn pieces in their original packaging within 14 days of delivery for a refund to your original payment method.', 'For hygiene reasons, pierced earrings cannot be returned unless faulty.']},
      {heading: 'Exchanges', paragraphs: ['Need a different size? Contact us within 14 days and we will arrange an exchange, subject to availability.']},
    ],
  },
  {
    slug: 'size-guide',
    title: 'Size Guide',
    intro: 'Measurements are body measurements in centimetres. Between sizes? Choose the larger for a relaxed fit.',
    sections: [{heading: 'Need help?', paragraphs: ['Message us with your measurements and the piece you are looking at, and we will recommend a size.']}],
  },
  {
    slug: 'care',
    title: 'Jewelry Care',
    intro: 'A little care keeps gold and silver looking their best for years.',
    sections: [
      {heading: 'Everyday', paragraphs: ['Put jewelry on last, after perfume and creams, and take it off first. Remove it before swimming, showering or exercising.']},
      {heading: 'Cleaning', paragraphs: ['Wipe pieces with a soft, dry cloth after wearing. Avoid chemical cleaners and ultrasonic machines on vermeil.']},
      {heading: 'Storage', paragraphs: ['Store each piece separately in the pouch provided, away from humidity, to prevent scratches and tarnish.']},
    ],
  },
  {
    slug: 'contact',
    title: 'Contact us',
    intro: 'We usually reply within one working day.',
    sections: [],
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    intro: 'How we collect, use and protect your personal information.',
    isPlaceholderLegal: true,
    sections: [
      {heading: 'What we collect', paragraphs: ['Your name, contact details and delivery address when you order or create an account, and your order history.']},
      {heading: 'How we use it', paragraphs: ['To process and deliver orders, provide customer service and, if you agree, send news about new collections.']},
      {heading: 'Your rights', paragraphs: ['You can ask to see, correct or delete your personal data at any time by contacting us.']},
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of Service',
    intro: 'The terms that apply when you shop with Massimo Apparel.',
    isPlaceholderLegal: true,
    sections: [
      {heading: 'Orders', paragraphs: ['An order is accepted when payment is confirmed. Prices include VAT where applicable.']},
      {heading: 'Availability', paragraphs: ['Pieces are made in small runs. If an item becomes unavailable after you order, we will refund it in full.']},
    ],
  },
];

export const sizeCharts = {
  clothing: {
    columns: ['Size', 'Bust', 'Waist', 'Hips'],
    rows: [
      ['XS', '80', '62', '88'],
      ['S', '84', '66', '92'],
      ['M', '88', '70', '96'],
      ['L', '94', '76', '102'],
      ['XL', '100', '82', '108'],
    ],
  },
  rings: {
    columns: ['Ring size', 'Inner diameter (mm)', 'Circumference (mm)'],
    rows: [
      ['5', '15.7', '49.3'],
      ['6', '16.5', '51.9'],
      ['7', '17.3', '54.4'],
      ['8', '18.1', '57.0'],
    ],
  },
};
