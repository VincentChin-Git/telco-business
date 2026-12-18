import { useNavigate, useParams } from 'react-router';
import { Alert, Button, Card, Descriptions, Space, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { ArrowLeftOutlined } from '@ant-design/icons';

import type {
  EsimProductSyncReportResponse,
  EsimProductSyncReportStatus,
  ProviderCardFailInfo,
  ProviderProductSyncChange,
} from '@telco/shared';

import { useEsimProductSyncReport, getSyncReportFieldLabel } from '@/features';
import { formatDate, formatDuration, formatValue } from '@/utils';

const { Title, Text } = Typography;

const statusColors: Record<EsimProductSyncReportStatus, string> = {
  SUCCESS: 'success',
  PARTIAL_SUCCESS: 'warning',
  FAILED: 'error',
};

export function EsimProductSyncReportDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const {
    data: report,
    isLoading,
    error,
    isError,
  } = useEsimProductSyncReport({
    id: id ?? '',
  });

  const cardFailureColumns: ColumnsType<ProviderCardFailInfo> = [
    {
      title: 'Card Type',
      dataIndex: 'cardType',
      key: 'cardType',
      width: 180,
    },
    {
      title: 'Error',
      dataIndex: 'error',
      key: 'error',
    },
  ];

  const changedProductColumns: ColumnsType<ProviderProductSyncChange> = [
    {
      title: 'Product Code',
      dataIndex: 'productCode',
      key: 'productCode',
      width: 180,
      ellipsis: true,
    },
    {
      title: 'Product Name',
      dataIndex: 'productName',
      key: 'productName',
      width: 220,
      ellipsis: true,
    },
    {
      title: 'Changed Fields',
      key: 'changes',
      render: (_, record) => (
        <Space wrap>
          {Object.keys(record.changes).map((field) => (
            <Tag key={field} color="blue">
              {getSyncReportFieldLabel(field)}
            </Tag>
          ))}
        </Space>
      ),
    },
  ];

  const renderReportDetails = (record: EsimProductSyncReportResponse) => (
    <>
      <Descriptions
        bordered
        column={{ xs: 1, sm: 2, md: 3 }}
        items={[
          {
            key: 'status',
            label: 'Status',
            children: (
              <Tag color={statusColors[record.status]}>{record.status.replaceAll('_', ' ')}</Tag>
            ),
          },
          {
            key: 'startedAt',
            label: 'Started At',
            children: formatDate(record.startedAt),
          },
          {
            key: 'completedAt',
            label: 'Completed At',
            children: formatDate(record.completedAt),
          },
          {
            key: 'duration',
            label: 'Duration',
            children: formatDuration(record.durationMs),
          },
          {
            key: 'createdAt',
            label: 'Report Created At',
            children: formatDate(record.createdAt),
          },
        ]}
      />

      <Card title="Sync Statistics" className="mt-4">
        <Descriptions
          bordered
          column={{ xs: 1, sm: 2, md: 3 }}
          items={[
            {
              key: 'totalFetched',
              label: 'Total Fetched',
              children: record.totalFetched,
            },
            {
              key: 'created',
              label: 'Created',
              children: record.created,
            },
            {
              key: 'updated',
              label: 'Updated',
              children: record.updated,
            },
            {
              key: 'pagesFetched',
              label: 'Pages Fetched',
              children: record.pagesFetched,
            },
            {
              key: 'cardsSynced',
              label: 'Cards Synced',
              children: record.cardsSynced,
            },
            {
              key: 'cardsSyncedFailCount',
              label: 'Card Failures',
              children: (
                <Tag color={record.cardsSyncedFailCount > 0 ? 'error' : 'success'}>
                  {record.cardsSyncedFailCount}
                </Tag>
              ),
            },
          ]}
        />
      </Card>

      {record.errorMessage && (
        <Alert
          className="mt-4"
          type="error"
          showIcon
          title="Sync Error"
          description={record.errorMessage}
        />
      )}

      <Card title={`Card Sync Failures (${record.cardsSyncedFail.length})`} className="mt-4">
        <Table<ProviderCardFailInfo>
          rowKey="cardType"
          columns={cardFailureColumns}
          dataSource={record.cardsSyncedFail}
          pagination={false}
          locale={{ emptyText: 'No card sync failures' }}
          scroll={{ x: 'max-content' }}
          size="small"
        />
      </Card>

      <Card
        title={`Unmapped Country Codes (${record.unmappedCountryCodes.length})`}
        className="mt-4"
      >
        {record.unmappedCountryCodes.length > 0 ? (
          <Space wrap>
            {record.unmappedCountryCodes.map((code) => (
              <Tag key={code} color="warning">
                {code}
              </Tag>
            ))}
          </Space>
        ) : (
          <Text type="secondary">No unmapped country codes.</Text>
        )}
      </Card>

      <Card
        title={`Created Products' Code (${record.createdProductCodes.length})`}
        className="mt-4"
      >
        {record.createdProductCodes.length > 0 ? (
          <Space wrap>
            {record.createdProductCodes.map((code) => (
              <Tag key={code}>{code}</Tag>
            ))}
          </Space>
        ) : (
          <Text type="secondary">No new products created.</Text>
        )}
      </Card>

      <Card title={`Changed Products (${record.changedProducts.length})`} className="mt-4">
        <Table<ProviderProductSyncChange>
          rowKey="productCode"
          columns={changedProductColumns}
          dataSource={record.changedProducts}
          pagination={{ pageSize: 10, showSizeChanger: true }}
          scroll={{ x: 'max-content' }}
          size="small"
          expandable={{
            expandedRowRender: (product) => (
              <Table
                rowKey="field"
                size="small"
                pagination={false}
                dataSource={Object.entries(product.changes).map(([field, change]) => ({
                  field,
                  oldValue: formatValue(change.old),
                  newValue: formatValue(change.new),
                }))}
                columns={[
                  {
                    title: 'Field',
                    dataIndex: 'field',
                    key: 'field',
                    render: (value: string) => getSyncReportFieldLabel(value),
                    width: 180,
                  },
                  {
                    title: 'Old Value',
                    dataIndex: 'oldValue',
                    key: 'oldValue',
                    render: (value: string) => <Text className="break-all">{value}</Text>,
                  },
                  {
                    title: 'New Value',
                    dataIndex: 'newValue',
                    key: 'newValue',
                    render: (value: string) => <Text className="break-all">{value}</Text>,
                  },
                ]}
                scroll={{ x: 'max-content' }}
              />
            ),
          }}
        />
      </Card>
    </>
  );

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-auto">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/admin/esim-product-sync-reports')}
          >
            Back
          </Button>

          <Title level={3} className="mb-0!">
            Sync Report Details
          </Title>
        </Space>
      </div>

      {isError && (
        <Alert
          type="error"
          showIcon
          title="Unable to load sync report"
          description={error instanceof Error ? error.message : 'An unexpected error occurred.'}
        />
      )}

      {isLoading && (
        <Card loading>
          <div className="h-32" />
        </Card>
      )}

      {!isLoading && !isError && !report && (
        <Alert
          type="warning"
          showIcon
          title="Sync report not found"
          description="The requested sync report does not exist."
        />
      )}

      {!isLoading && report && renderReportDetails(report)}
    </div>
  );
}
