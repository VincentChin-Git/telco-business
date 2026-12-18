import {
  DashboardOutlined,
  DollarOutlined,
  HistoryOutlined,
  MobileOutlined,
} from '@ant-design/icons';

import { Layout, Menu } from 'antd';
import { Link, Outlet, useLocation } from 'react-router';

const { Sider, Content } = Layout;

export function AdminLayout() {
  const location = useLocation();

  return (
    <Layout className="h-screen min-h-0 overflow-hidden">
      <Sider theme="dark" className="h-full overflow-hidden">
        <div className="flex pt-6 pb-2 justify-center items-center border-b">
          <span className="text-lg font-semibold text-white">Telco Admin</span>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={[
            {
              key: '/admin/dashboard',
              icon: <DashboardOutlined />,
              label: <Link to="/admin/dashboard">Dashboard</Link>,
            },
            {
              key: '/admin/esim-products',
              icon: <MobileOutlined />,
              label: <Link to="/admin/esim-products">eSIM Products</Link>,
            },
            {
              key: '/admin/currencies',
              icon: <DollarOutlined />,
              label: <Link to="/admin/currencies">Currencies</Link>,
            },
            {
              key: '/admin/esim-product-sync-reports',
              icon: <HistoryOutlined />,
              label: <Link to="/admin/esim-product-sync-reports">eSIM Sync Reports</Link>,
            },
          ]}
        />
      </Sider>

      <Layout className="flex min-h-0 overflow-hidden">
        <Content className="min-h-0 h-full flex-1 overflow-hidden bg-slate-100 p-6">
          <div className="h-full min-h-0 overflow-hidden">
            <Outlet />
          </div>
        </Content>
      </Layout>

      <div className=" hidden" />
    </Layout>
  );
}
