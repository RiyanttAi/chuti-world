import { BUSINESS } from '@/config/business';

export const PRIMARY_PHONE = BUSINESS.phones[0];
export const PRIMARY_EMAIL = BUSINESS.emails[0];

// 'tel:+919047092013' -> '919047092013' (digits only, as wa.me requires)
export const WHATSAPP = PRIMARY_PHONE.href.replace(/\D/g, '');

export const WHATSAPP_LINK = (text: string) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

export const MAPS_QUERY = [BUSINESS.name, ...BUSINESS.address].join(', ');
export const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_QUERY)}`;
export const MAPS_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(MAPS_QUERY)}&output=embed`;