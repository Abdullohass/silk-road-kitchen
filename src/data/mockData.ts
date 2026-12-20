import { MenuItem, Table } from '../models/types';

export const TABLES: Table[] = [
  { number: 1, seats: 2 },
  { number: 2, seats: 4 },
  { number: 3, seats: 4 },
  { number: 4, seats: 6 },
  { number: 5, seats: 8 },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'plov-1',
    name: 'Tashkent Plov',
    category: 'Plov',
    priceUzs: 35000,
    prepTimeMin: 60,
    description: 'Traditional rice with lamb, yellow carrots, chickpeas, and raisins.',
  },
  {
    id: 'salad-1',
    name: 'Achichuk Salad',
    category: 'Salads',
    priceUzs: 18000,
    prepTimeMin: 10,
    description: 'Fresh sliced tomatoes, onions, and basil.',
  },
  {
    id: 'salad-2',
    name: 'Chiroqchi Salad',
    category: 'Salads',
    priceUzs: 20000,
    prepTimeMin: 12,
    description: 'Cucumbers, tomatoes, herbs, and light oil dressing.',
  },
  {
    id: 'drink-1',
    name: 'Green Tea (Pot)',
    category: 'Drinks',
    priceUzs: 10000,
    prepTimeMin: 5,
    description: 'Hot traditional Kok Choy.',
  },
];
