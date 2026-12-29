import { Globe2, PackageCheck, ShieldCheck, Truck } from 'lucide-react';

export const COMPANY_EMAIL = import.meta.env.VITE_COMPANY_EMAIL || '';
export const COMPANY_PHONE = import.meta.env.VITE_COMPANY_PHONE || '';
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');

export const PRODUCTS = [
  {
    name: 'Cotton T-Shirts',
    description: 'Cotton crew-neck and custom T-shirts for retail and private-label requirements.',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900',
  },
  {
    name: 'Hotel Bedsheets & Bed Linen',
    description: 'Cotton bed linen for hospitality, institutional and wholesale requirements.',
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=900',
  },
  {
    name: 'Cotton Terry Towels',
    description: 'Bath, hand and face towels in buyer-specified sizes and weights.',
    image: 'https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?w=900',
  },
  {
    name: 'Cotton Polo Shirts',
    description: 'Cotton polo shirts for corporate, casualwear and retail collections.',
    image: 'https://images.unsplash.com/photo-1625910513413-5fc9e2b7e8d7?w=900',
  },
];

export const PERKS = [
  {
    Icon: ShieldCheck,
    title: 'Quality focus',
    description: 'Attention to material, construction, finishing and agreed specifications.',
  },
  {
    Icon: PackageCheck,
    title: 'Buyer-led options',
    description: 'Sizes, colours, branding and packaging discussed for each order.',
  },
  {
    Icon: Globe2,
    title: 'Global outlook',
    description: 'Building relationships with importers, wholesalers and business buyers.',
  },
  {
    Icon: Truck,
    title: 'Order coordination',
    description: 'Communication around order details, documentation and shipment planning.',
  },
];

export const TARGET_MARKETS = [
  'Netherlands',
  'United States',
  'Canada',
  'United Kingdom',
  'Europe',
];
