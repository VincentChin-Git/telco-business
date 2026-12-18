import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Button, Select, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EyeOutlined } from '@ant-design/icons';

import type { EsimProductSyncReportResponse, EsimProductSyncReportStatus } from '@telco/shared';

import { useEsimProductSyncReports } from '@/features/esim-product-sync-reports/esim-product-sync-report.query';
import { useTableHeight } from '@/hooks/use-table-height';
import { useTablePagination } from '@/hooks/use-table-pagination';
import { formatDate, formatDuration } from '@/utils';

const { Title } = Typography;

const statusColors: Record<EsimProductSyncReportStatus, string> = {
  SUCCESS: 'success',
  PARTIAL_SUCCESS: 'warning',
  FAILED: 'error',
};

const statusOptions = [
  { label: 'All Statuses', value: undefined },
  { label: 'Success', value: 'SUCCESS' },
  { label: 'Partial Success', value: 'PARTIAL_SUCCESS' },
  { label: 'Failed', value: 'FAILED' },
];

export function EsimProductSyncReportListPage() {
  const navigate = useNavigate();

  const [status, setStatus] = useState<EsimProductSyncReportStatus | undefined>();

  const { pagination, getRowNumber } = useTablePagination();
  const { containerRef, tableHeight } = useTableHeight();

  const { data, isLoading, error, isError } = useEsimProductSyncReports({
    page: pagination.current,
    pageSize: pagination.pageSize,
    status,
  });

  const handleStatusChange = (value: EsimProductSyncReportStatus | undefined) => {
    setStatus(value);
    pagination.onChange(1, pagination.pageSize);
  };

  const columns: ColumnsType<EsimProductSyncReportResponse> = [
    {
      title: 'No.',
      key: 'rowNumber',
      width: 70,
      fixed: 'left',
      render: (_, __, index) => getRowNumber(index),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (value: EsimProductSyncReportStatus) => (
        <Tag color={statusColors[value]}>{value.replaceAll('_', ' ')}</Tag>
      ),
    },
    {
      title: 'Started At',
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 180,
      render: formatDate,
    },
    {
      title: 'Completed At',
      dataIndex: 'completedAt',
      key: 'completedAt',
      width: 180,
      render: formatDate,
    },
    {
      title: 'Duration',
      dataIndex: 'durationMs',
      key: 'durationMs',
      width: 110,
      render: formatDuration,
    },
    {
      title: 'Fetched',
      dataIndex: 'totalFetched',
      key: 'totalFetched',
      width: 100,
    },
    {
      title: 'Created',
      dataIndex: 'created',
      key: 'created',
      width: 100,
    },
    {
      title: 'Updated',
      dataIndex: 'updated',
      key: 'updated',
      width: 100,
    },
    {
      title: 'Cards Synced',
      dataIndex: 'cardsSynced',
      key: 'cardsSynced',
      width: 120,
    },
    {
      title: 'Card Failures',
      dataIndex: 'cardsSyncedFailCount',
      key: 'cardsSyncedFailCount',
      width: 120,
      render: (value: number) => <Tag color={value > 0 ? 'error' : 'success'}>{value}</Tag>,
    },
    {
      title: 'Unmapped Countries',
      dataIndex: 'unmappedCountryCodes',
      key: 'unmappedCountryCodes',
      width: 150,
      render: (codes: string[]) =>
        codes.length > 0 ? <Tag color="warning">{codes.length}</Tag> : '-',
    },
    {
      title: 'Error',
      dataIndex: 'errorMessage',
      key: 'errorMessage',
      width: 200,
      ellipsis: true,
      render: (value: string | null) => value || '-',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      fixed: 'right',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/admin/esim-product-sync-reports/${record.id}`)}
        />
      ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <Title level={3} className="mb-0!">
          eSIM Product Sync Reports
        </Title>

        <Select
          placeholder="Filter by status"
          allowClear
          className="w-48"
          value={status}
          options={statusOptions}
          onChange={handleStatusChange}
        />
      </div>

      {isError && (
        <Alert
          type="error"
          showIcon
          title="Unable to load sync reports"
          description={error instanceof Error ? error.message : 'An unexpected error occurred.'}
        />
      )}

      <div className="min-h-0 flex-1 overflow-hidden rounded-lg bg-white" ref={containerRef}>
        <Table<EsimProductSyncReportResponse>
          rowKey="id"
          columns={columns}
          dataSource={data?.data ?? []}
          loading={isLoading}
          pagination={{
            ...pagination,
            total: data?.pagination?.total,
          }}
          scroll={{
            x: 'max-content',
            y: tableHeight > 0 ? tableHeight : undefined,
          }}
        />
      </div>
    </div>
  );
}
