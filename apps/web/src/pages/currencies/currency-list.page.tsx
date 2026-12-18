import { Alert, Button, Space, Table } from 'antd';
import type { TableColumnsType } from 'antd';
import { EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import type { CurrencyResponse } from '@telco/shared';

import { CurrencyForm, useCurrencies } from '@/features';
import { useTableHeight, useTablePagination } from '@/hooks';
import { useState } from 'react';

export function CurrencyListPage() {
  const { pagination, getRowNumber } = useTablePagination(10);
  const {
    data: result,
    isLoading,
    isError,
    error,
    refetch,
  } = useCurrencies({ page: pagination.current, pageSize: pagination.pageSize });
  const { containerRef, tableHeight } = useTableHeight();
  const currencies = result?.data ?? [];
  const total = result?.pagination?.total;

  const [formOpen, setFormOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyResponse | undefined>();

  const handleAdd = () => {
    setSelectedCurrency(undefined);
    setFormOpen(true);
  };

  const handleEdit = (currency: CurrencyResponse) => {
    setSelectedCurrency(currency);
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setSelectedCurrency(undefined);
  };

  const handleSuccess = () => {
    setFormOpen(false);
    setSelectedCurrency(undefined);
  };

  const columns: TableColumnsType<CurrencyResponse> = [
    {
      title: 'No.',
      key: 'number',
      width: 70,
      render: (_value, _record, index) => getRowNumber(index),
    },
    {
      title: 'From',
      dataIndex: 'fromCurrency',
      key: 'fromCurrency',
    },
    {
      title: 'To',
      dataIndex: 'toCurrency',
      key: 'toCurrency',
    },
    {
      title: 'Exchange Rate',
      dataIndex: 'exchangeRate',
      key: 'exchangeRate',
    },
    {
      title: 'Last Updated',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (value: string) => new Date(value).toLocaleString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_value, record) => (
        <Button
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => handleEdit(record)}
        />
      ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <div className="flex shrink-0 items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Currencies</h1>
          <p className="mt-1 text-sm text-slate-500">Manage currency exchange rates.</p>
        </div>

        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Add Currency
          </Button>

          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            Refresh
          </Button>
        </Space>
      </div>

      {isError && (
        <Alert
          type="error"
          showIcon
          title="Unable to load currencies"
          description={error instanceof Error ? error.message : 'An unexpected error occurred.'}
        />
      )}

      <div className="min-h-0 flex-1 overflow-hidden rounded-lg bg-white" ref={containerRef}>
        <Table<CurrencyResponse>
          rowKey="id"
          columns={columns}
          dataSource={currencies}
          loading={isLoading}
          pagination={{ ...pagination, total }}
          scroll={{
            x: 'max-content',
            y: tableHeight > 0 ? tableHeight : undefined,
          }}
        />
      </div>

      <CurrencyForm
        open={formOpen}
        currency={selectedCurrency}
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
