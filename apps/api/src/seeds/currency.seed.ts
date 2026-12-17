import { prisma } from '@/lib';

const currencies = [
  {
    fromCurrency: 'USD',
    toCurrency: 'MYR',
    exchangeRate: '4.18260000',
    isActive: true,
  },
  {
    fromCurrency: 'SGD',
    toCurrency: 'MYR',
    exchangeRate: '3.20979000',
    isActive: true,
  },
  {
    fromCurrency: 'HKD',
    toCurrency: 'MYR',
    exchangeRate: '0.53386600',
    isActive: true,
  },
  {
    fromCurrency: 'CNY',
    toCurrency: 'MYR',
    exchangeRate: '0.62317600',
    isActive: true,
  },
  {
    fromCurrency: 'JPY',
    toCurrency: 'MYR',
    exchangeRate: '0.02589050',
    isActive: true,
  },
  {
    fromCurrency: 'KRW',
    toCurrency: 'MYR',
    exchangeRate: '0.00310988',
    isActive: true,
  },
  {
    fromCurrency: 'THB',
    toCurrency: 'MYR',
    exchangeRate: '0.12265300',
    isActive: true,
  },
  {
    fromCurrency: 'IDR',
    toCurrency: 'MYR',
    exchangeRate: '0.00022683',
    isActive: true,
  },
  {
    fromCurrency: 'PHP',
    toCurrency: 'MYR',
    exchangeRate: '0.06514290',
    isActive: true,
  },
  {
    fromCurrency: 'VND',
    toCurrency: 'MYR',
    exchangeRate: '0.00016015',
    isActive: true,
  },
];

export async function seedCurrencies(): Promise<void> {
  const existingCount = await prisma.currency.count();

  if (existingCount > 0) {
    console.log('[Seed] Currency table already contains data. Skipping.');
    return;
  }

  await prisma.currency.createMany({
    data: currencies,
  });

  console.log(`[Seed] Successfully inserted ${currencies.length} currency pair(s).`);
}
