// Seed figures for one household: the Alvarez-Rowe family, November 2026.
// Everything else on the site is derived from these numbers by model.js.
// Amounts are whole dollars or cents, stored as numbers, never formatted strings.

export const household = {
  family: 'Alvarez-Rowe',
  month: 'November 2026',
  monthKey: '2026-11',
  takeHomePay: 8100,
  note: 'Two paydays are in. The side invoice and interest are in too; three categories are over their limits with six days left in the month.',
};

export const categories = [
  { id: 'housing', name: 'Housing', limit: 2180, color: '#b45f3f' },
  { id: 'groceries', name: 'Groceries', limit: 820, color: '#56775f' },
  { id: 'utilities', name: 'Utilities', limit: 360, color: '#bd8b31' },
  { id: 'transport', name: 'Transport', limit: 450, color: '#7c6a9c' },
  { id: 'dining', name: 'Dining out', limit: 300, color: '#a44337' },
  { id: 'health', name: 'Health', limit: 300, color: '#4f7e86' },
  { id: 'kids', name: 'Kids & school', limit: 360, color: '#c17a4d' },
  { id: 'fun', name: 'Fun & extras', limit: 250, color: '#8c6a4a' },
];

// Four income entries and twenty-nine spending entries, all dated this month.
export const transactions = [
  { id: 't01', date: '2026-11-01', description: 'Mara · November payroll', category: 'income', amount: 4860, type: 'income' },
  { id: 't02', date: '2026-11-01', description: 'Dev · November payroll', category: 'income', amount: 3240, type: 'income' },
  { id: 't03', date: '2026-11-16', description: 'Larkspur Studio · design invoice', category: 'income', amount: 210, type: 'income' },
  { id: 't04', date: '2026-11-20', description: 'Community credit union · interest', category: 'income', amount: 24, type: 'income' },

  { id: 't05', date: '2026-11-01', description: 'Mortgage · Cedar Lane', category: 'housing', amount: 1880, type: 'expense' },
  { id: 't06', date: '2026-11-02', description: 'Home insurance · Willow Mutual', category: 'housing', amount: 96, type: 'expense' },
  { id: 't07', date: '2026-11-05', description: 'Property tax escrow', category: 'housing', amount: 174, type: 'expense' },

  { id: 't08', date: '2026-11-02', description: 'Riverbend Market · weekly shop', category: 'groceries', amount: 214.6, type: 'expense' },
  { id: 't09', date: '2026-11-09', description: 'Riverbend Market · weekly shop', category: 'groceries', amount: 198.35, type: 'expense' },
  { id: 't10', date: '2026-11-16', description: 'Riverbend Market · weekly shop', category: 'groceries', amount: 226.8, type: 'expense' },
  { id: 't11', date: '2026-11-23', description: 'Riverbend Market · weekly shop', category: 'groceries', amount: 140.25, type: 'expense' },

  { id: 't12', date: '2026-11-04', description: 'Electricity · Cedar County Power', category: 'utilities', amount: 118.4, type: 'expense' },
  { id: 't13', date: '2026-11-04', description: 'Water and sewer', category: 'utilities', amount: 62.15, type: 'expense' },
  { id: 't14', date: '2026-11-11', description: 'Natural gas · Northline', category: 'utilities', amount: 74.45, type: 'expense' },
  { id: 't15', date: '2026-11-18', description: 'Mobile phones · two lines', category: 'utilities', amount: 95, type: 'expense' },

  { id: 't16', date: '2026-11-03', description: 'Fuel · Shell on 9th', category: 'transport', amount: 68.2, type: 'expense' },
  { id: 't17', date: '2026-11-07', description: 'Transit passes · two adults', category: 'transport', amount: 156, type: 'expense' },
  { id: 't18', date: '2026-11-14', description: 'Fuel · Shell on 9th', category: 'transport', amount: 74.8, type: 'expense' },
  { id: 't19', date: '2026-11-21', description: 'Car insurance · quarter share', category: 'transport', amount: 121, type: 'expense' },

  { id: 't20', date: '2026-11-05', description: 'Cedar & Spoon · dinner', category: 'dining', amount: 86.4, type: 'expense' },
  { id: 't21', date: '2026-11-12', description: 'Corner Bakery · coffee', category: 'dining', amount: 18.75, type: 'expense' },
  { id: 't22', date: '2026-11-17', description: 'Noodle House · dinner', category: 'dining', amount: 64.2, type: 'expense' },
  { id: 't23', date: '2026-11-22', description: 'Pizza night · home delivery', category: 'dining', amount: 52.9, type: 'expense' },
  { id: 't24', date: '2026-11-25', description: "Friends' birthday dinner", category: 'dining', amount: 132.4, type: 'expense' },

  { id: 't25', date: '2026-11-06', description: 'Pharmacy · prescription', category: 'health', amount: 42.3, type: 'expense' },
  { id: 't26', date: '2026-11-13', description: 'Dentist · copay', category: 'health', amount: 120, type: 'expense' },
  { id: 't27', date: '2026-11-19', description: 'Gym · family membership', category: 'health', amount: 98, type: 'expense' },

  { id: 't28', date: '2026-11-08', description: 'Robotics club · term fee', category: 'kids', amount: 145, type: 'expense' },
  { id: 't29', date: '2026-11-10', description: 'School lunch account', category: 'kids', amount: 120, type: 'expense' },
  { id: 't30', date: '2026-11-20', description: 'Piano lessons · four weeks', category: 'kids', amount: 160, type: 'expense' },

  { id: 't31', date: '2026-11-09', description: 'Streaming bundle', category: 'fun', amount: 34, type: 'expense' },
  { id: 't32', date: '2026-11-16', description: 'Garden supplies · nursery', category: 'fun', amount: 92.4, type: 'expense' },
  { id: 't33', date: '2026-11-21', description: 'Concert tickets · two seats', category: 'fun', amount: 145, type: 'expense' },
];

export const goals = [
  {
    id: 'emergency', name: 'Emergency fund', target: 12000, saved: 8450,
    monthly: 600, why: 'Six months of essentials',
    contributions: [
      { date: '2026-11-05', amount: 400, label: 'Payday transfer' },
      { date: '2026-11-20', amount: 250, label: 'From side invoice' },
    ],
  },
  {
    id: 'kitchen', name: 'Kitchen renovation', target: 9500, saved: 3180,
    monthly: 350, why: 'Cabinets, worktops and floor',
    contributions: [
      { date: '2026-11-12', amount: 300, label: 'Autumn bonus' },
      { date: '2026-11-22', amount: 180, label: 'Weekend transfer' },
    ],
  },
  {
    id: 'japan', name: 'Japan trip 2027', target: 6000, saved: 1940,
    monthly: 250, why: 'Flights and fourteen nights',
    contributions: [
      { date: '2026-11-08', amount: 250, label: 'Monthly deposit' },
      { date: '2026-11-24', amount: 120, label: 'Fare watch fund' },
    ],
  },
];

// Eleven closed months; model.js appends the live month from the entries above,
// so the trend always shows twelve points and always agrees with the register.
export const history = [
  { label: 'Dec 2025', short: 'Dec', income: 7910, spend: 5640 },
  { label: 'Jan 2026', short: 'Jan', income: 8020, spend: 4930 },
  { label: 'Feb 2026', short: 'Feb', income: 8020, spend: 5180 },
  { label: 'Mar 2026', short: 'Mar', income: 8140, spend: 5390 },
  { label: 'Apr 2026', short: 'Apr', income: 8140, spend: 5120 },
  { label: 'May 2026', short: 'May', income: 8260, spend: 5470 },
  { label: 'Jun 2026', short: 'Jun', income: 8260, spend: 5820 },
  { label: 'Jul 2026', short: 'Jul', income: 8300, spend: 5690 },
  { label: 'Aug 2026', short: 'Aug', income: 8300, spend: 5430 },
  { label: 'Sep 2026', short: 'Sep', income: 8350, spend: 5260 },
  { label: 'Oct 2026', short: 'Oct', income: 8350, spend: 5580 },
];
