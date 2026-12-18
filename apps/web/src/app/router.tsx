import { createBrowserRouter } from 'react-router';

import { AdminLayout } from '@/layouts';
import {
  CurrencyListPage,
  DashboardPage,
  EsimProductDetailPage,
  EsimProductListPage,
} from '@/pages';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AdminLayout />,
    children: [
      {
        path: 'admin',
        children: [
          {
            path: 'currencies',
            element: <CurrencyListPage />,
          },
          {
            path: 'dashboard',
            element: <DashboardPage />,
          },
          { path: 'esim-products/:id', element: <EsimProductDetailPage /> },
          {
            path: 'esim-products',
            element: <EsimProductListPage />,
          },
        ],
      },
    ],
  },
]);
