export const BUSINESS = {
  name: 'CHUTI WORLD',
  tagline: 'Little Hand, Big Smile',
  address: ['70, W Tower St', 'Madurai Main', 'Madurai', 'Tamil Nadu – 625001', 'India'],
  phones: [
    { display: '90470-92013', href: 'tel:+919047092013' },
    { display: '86089-07429', href: 'tel:+918608907429' },
  ],
  emails: ['info@chutiworld.com', 'contact@chutiworld.com'],
} as const;

export const POLICY_SLUGS = [
  'shipping-and-delivery',
  'return-policy',
  'refund-policy',
  'cancellation-policy',
  'privacy-policy',
  'terms-and-conditions',
] as const;

export const POLICY_TITLES: Record<string, string> = {
  'shipping-and-delivery': 'Shipping and Delivery Policy',
  'return-policy': 'Return Policy',
  'refund-policy': 'Refund Policy',
  'cancellation-policy': 'Cancellation Policy',
  'privacy-policy': 'Privacy Policy',
  'terms-and-conditions': 'Terms and Conditions',
};

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
