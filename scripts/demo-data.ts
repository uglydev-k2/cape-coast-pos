// Fictional demo catalogue for a Cape Coast provision shop. Prices are invented, in pesewas.
export interface DemoUnit {
  name: string;
  base_qty: number;
  is_base?: boolean;
  retail?: number;
  wholesale?: number;
}
export interface DemoProduct {
  name: string;
  variant: string;
  category: string;
  base_unit: string;
  low: number;
  favourite?: boolean;
  units: DemoUnit[];
  /** Opening stock, expressed as [unit name, quantity]. */
  opening: [string, number];
}

export const DEMO_SHOP = {
  name: "Auntie Esi's Provisions (DEMO)",
  location: "Kotokuraba Road, Cape Coast (fictional)",
  phone: "000 000 0000",
  momo_wallet: "000 000 0000 · Demo wallet",
};

export const DEMO_ACCOUNTS = {
  owner: { email: "owner@demo.ccpos.test", password: "demo-owner-2026", name: "Esi (Owner)" },
  cashier: { email: "cashier@demo.ccpos.test", password: "demo-cashier-2026", name: "Kojo (Cashier)" },
};

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    name: "Bottled Water", variant: "500 ml", category: "Drinks", base_unit: "bottle", low: 24, favourite: true,
    units: [
      { name: "bottle", base_qty: 1, is_base: true, retail: 300, wholesale: 270 },
      { name: "pack", base_qty: 6, retail: 1700, wholesale: 1550 },
      { name: "carton", base_qty: 24, retail: 6000, wholesale: 5600 },
    ],
    opening: ["carton", 5],
  },
  {
    name: "Bottled Water", variant: "1.5 L", category: "Drinks", base_unit: "bottle", low: 12,
    units: [
      { name: "bottle", base_qty: 1, is_base: true, retail: 600, wholesale: 550 },
      { name: "carton", base_qty: 12, retail: 6600, wholesale: 6200 },
    ],
    opening: ["carton", 4],
  },
  {
    name: "Sachet Water", variant: "500 ml", category: "Drinks", base_unit: "sachet", low: 60, favourite: true,
    units: [
      { name: "sachet", base_qty: 1, is_base: true, retail: 50 },
      { name: "bag", base_qty: 30, retail: 1200, wholesale: 1000 },
    ],
    opening: ["bag", 12],
  },
  {
    name: "Malt Drink", variant: "330 ml can", category: "Drinks", base_unit: "can", low: 12,
    units: [
      { name: "can", base_qty: 1, is_base: true, retail: 1000, wholesale: 920 },
      { name: "pack", base_qty: 6, retail: 5800, wholesale: 5400 },
      { name: "carton", base_qty: 24, retail: 22800, wholesale: 21500 },
    ],
    opening: ["carton", 2],
  },
  {
    name: "Cream Crackers", variant: "100 g", category: "Biscuits", base_unit: "packet", low: 10, favourite: true,
    units: [
      { name: "packet", base_qty: 1, is_base: true, retail: 500, wholesale: 450 },
      { name: "carton", base_qty: 20, retail: 9500, wholesale: 8800 },
    ],
    opening: ["carton", 3],
  },
  {
    name: "Shortbread Biscuits", variant: "60 g", category: "Biscuits", base_unit: "packet", low: 12,
    units: [
      { name: "packet", base_qty: 1, is_base: true, retail: 250 },
      { name: "box", base_qty: 36, retail: 8500, wholesale: 8000 },
    ],
    opening: ["box", 2],
  },
  {
    name: "Instant Noodles", variant: "70 g", category: "Food", base_unit: "pack", low: 20, favourite: true,
    units: [
      { name: "pack", base_qty: 1, is_base: true, retail: 350, wholesale: 300 },
      { name: "box", base_qty: 40, retail: 13000, wholesale: 11800 },
    ],
    opening: ["box", 3],
  },
  {
    name: "Evaporated Milk", variant: "160 g tin", category: "Food", base_unit: "tin", low: 12, favourite: true,
    units: [
      { name: "tin", base_qty: 1, is_base: true, retail: 900, wholesale: 820 },
      { name: "carton", base_qty: 48, retail: 41000, wholesale: 38500 },
    ],
    opening: ["carton", 2],
  },
  {
    name: "Tomato Paste", variant: "70 g sachet", category: "Food", base_unit: "sachet", low: 25,
    units: [
      { name: "sachet", base_qty: 1, is_base: true, retail: 200 },
      { name: "box", base_qty: 50, retail: 9000, wholesale: 8500 },
    ],
    opening: ["box", 2],
  },
  {
    name: "Long Grain Rice", variant: "5 kg bag", category: "Food", base_unit: "bag", low: 3,
    units: [{ name: "bag", base_qty: 1, is_base: true, retail: 11000, wholesale: 10400 }],
    opening: ["bag", 10],
  },
  {
    name: "Vegetable Oil", variant: "1 L", category: "Food", base_unit: "bottle", low: 6,
    units: [
      { name: "bottle", base_qty: 1, is_base: true, retail: 3200, wholesale: 3000 },
      { name: "carton", base_qty: 12, retail: 37000, wholesale: 35000 },
    ],
    opening: ["carton", 2],
  },
  {
    name: "Bar Soap", variant: "200 g", category: "Household", base_unit: "bar", low: 10,
    units: [
      { name: "bar", base_qty: 1, is_base: true, retail: 700, wholesale: 640 },
      { name: "box", base_qty: 36, retail: 23000, wholesale: 21600 },
    ],
    opening: ["box", 1],
  },
  {
    name: "Toilet Tissue", variant: "single roll", category: "Household", base_unit: "roll", low: 10,
    units: [
      { name: "roll", base_qty: 1, is_base: true, retail: 400 },
      { name: "pack", base_qty: 10, retail: 3600, wholesale: 3300 },
      { name: "bale", base_qty: 40, retail: 13500, wholesale: 12600 },
    ],
    opening: ["bale", 2],
  },
];
