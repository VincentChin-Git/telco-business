import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Button, Input, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined } from '@ant-design/icons';

import type { EsimProductResponse } from '@telco/shared';

import { useEsimProducts } from '@/features/esim-products/esim-product.query';
import { PriceEditModal } from '@/features/esim-products/components/price-edit-modal';
import { useTableHeight } from '@/hooks/use-table-height';
import { useTablePagination } from '@/hooks/use-table-pagination';

const { Title } = Typography;

export function EsimProductListPage() {
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<EsimProductResponse | null>(null);

  const { pagination, getRowNumber } = useTablePagination();

  const { containerRef, tableHeight } = useTableHeight();

  const { data, isLoading, error, isError } = useEsimProducts({
    page: pagination.current,
    pageSize: pagination.pageSize,
    search: search || undefined,
  });

  const handleSearch = (value: string) => {
    setSearch(value.trim());
    pagination.onChange(1, pagination.pageSize);
  };

  const columns: ColumnsType<EsimProductResponse> = [
    {
      title: 'No.',
      key: 'rowNumber',
      width: 70,
      fixed: 'left',
      render: (_, __, index) => getRowNumber(index),
    },
    {
      title: 'Internal Name',
      dataIndex: 'internalName',
      key: 'internalName',
      width: 150,
      ellipsis: true,
      render: (value: string | null) => value || '-',
    },
    {
      title: 'Product Name',
      dataIndex: 'productName',
      key: 'productName',
      width: 150,
      ellipsis: true,
    },
    {
      title: 'Product Code',
      dataIndex: 'productCode',
      key: 'productCode',
      width: 150,
      ellipsis: true,
    },
    {
      title: 'Product Type',
      dataIndex: 'productType',
      key: 'productType',
      width: 130,
      ellipsis: true,
      render: (value: string) => (
        <Tag color={value === 'DAILY_PACK' ? 'blue' : 'purple'}>{value}</Tag>
      ),
    },
    {
      title: 'Country Codes',
      dataIndex: 'countryCodeList',
      key: 'countryCodeList',
      ellipsis: true,
      width: 130,
      render: (codes: string[]) => codes.join(', '),
    },
    {
      title: 'Selling Price',
      dataIndex: 'sellingPrice',
      key: 'sellingPrice',
      width: 180,
      ellipsis: true,
      render: (_, record) => (
        <Space>
          <span>
            {record.sellingCurrency} {record.sellingPrice}
          </span>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => setSelectedProduct(record)}
          />
        </Space>
      ),
    },
    {
      title: 'Updated At',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (value: string) => new Date(value).toLocaleString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 30,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => navigate(`/admin/esim-products/${record.id}`)}
        />
      ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <Title level={3} className="mb-0!">
          eSIM Products
        </Title>

        <Input.Search
          placeholder="Search product code or name"
          allowClear
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          onSearch={handleSearch}
          className="max-w-sm"
        />
      </div>

      {isError && (
        <Alert
          type="error"
          showIcon
          title="Unable to load products"
          description={error instanceof Error ? error.message : 'An unexpected error occurred.'}
        />
      )}

      <div className="min-h-0 flex-1 overflow-hidden rounded-lg bg-white" ref={containerRef}>
        <Table<EsimProductResponse>
          rowKey="id"
          columns={columns}
          dataSource={data?.data ?? []}
          loading={isLoading}
          pagination={{ ...pagination, total: data?.pagination?.total }}
          scroll={{
            x: 'max-content',
            y: tableHeight > 0 ? tableHeight : undefined,
          }}
        />
      </div>

      <PriceEditModal
        open={selectedProduct !== null}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
