import { createBrowserRouter, Navigate } from 'react-router';

import { AdminLayout } from '@/layouts';
import { CurrencyListPage, DashboardPage } from '@/pages';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/currencies" replace />,
      },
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
        ],
      },
    ],
  },
]);
