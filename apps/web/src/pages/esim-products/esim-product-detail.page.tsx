import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  Alert,
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  message,
  Skeleton,
  Space,
  Switch,
  Typography,
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';

import type { UpdateEsimProductRequest } from '@telco/shared';

import { useEsimProduct, useUpdateEsimProduct } from '@/features';

const { Text } = Typography;
const { TextArea } = Input;

interface ProductFormValues {
  internalName: string | null;
  internalDescription: string | null;
  internalNotes: string | null;
  isActive: boolean;
}

export function EsimProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm<ProductFormValues>();

  const { data: product, isLoading, isError } = useEsimProduct(id ?? '');

  const updateProduct = useUpdateEsimProduct();

  useEffect(() => {
    if (!product) return;

    form.setFieldsValue({
      internalName: product.internalName,
      internalDescription: product.internalDescription,
      internalNotes: product.internalNotes,
      isActive: product.isActive,
    });
  }, [form, product]);

  const handleSubmit = async (values: ProductFormValues) => {
    if (!id) return;

    const payload: UpdateEsimProductRequest = {
      internalName: values.internalName,
      internalDescription: values.internalDescription,
      internalNotes: values.internalNotes,
      isActive: values.isActive,
    };

    try {
      await updateProduct.mutateAsync({ id, payload });

      message.success('Product updated successfully.');
      navigate('/admin/esim-products');
    } catch {
      message.error('Failed to update product.');
    }
  };

  if (isLoading) {
    return <Skeleton active />;
  }

  if (isError || !product) {
    return (
      <Alert
        type="error"
        showIcon
        message="Unable to load product"
        description="The product may not exist or an error occurred while fetching it."
        action={<Button onClick={() => navigate('/admin/esim-products')}>Back to Products</Button>}
      />
    );
  }

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/esim-products')}>
            Back
          </Button>

          <div>
            <Typography.Title level={4} className="mb-0!">
              Product Details
            </Typography.Title>
            <Text type="secondary">{product.productCode}</Text>
          </div>
        </Space>

        <Button
          type="primary"
          icon={<SaveOutlined />}
          loading={updateProduct.isPending}
          onClick={() => form.submit()}
        >
          Save Changes
        </Button>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        disabled={updateProduct.isPending}
        className="flex-1 overflow-auto flex flex-col gap-4"
      >
        <Card title="Basic Information">
          <Descriptions column={{ xs: 1, sm: 2, lg: 3 }}>
            <Descriptions.Item label="Product Name">{product.productName}</Descriptions.Item>
            <Descriptions.Item label="Product Code">{product.productCode}</Descriptions.Item>
            <Descriptions.Item label="Product Type">{product.productType}</Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="Provider Information">
          <Descriptions column={{ xs: 1, sm: 2, lg: 3 }}>
            <Descriptions.Item label="Country Codes">
              {product.countryCodeList.join(', ') || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="MCC Codes">
              {product.mccList.join(', ') || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Period Type">{product.periodType ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="Usage Period">{product.usagePeriod}</Descriptions.Item>
            <Descriptions.Item label="Validity Period">{product.validityPeriod}</Descriptions.Item>
            <Descriptions.Item label="Data Limited">
              {product.dataLimited === 'Y' ? 'Yes' : 'No'}
            </Descriptions.Item>
            <Descriptions.Item label="Data">
              {product.dataTotal ?? '-'} {product.dataUnit}
            </Descriptions.Item>
            <Descriptions.Item label="High Speed">{product.highSpeed ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="Limit Speed">{product.limitSpeed ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="Activation Type">{product.activeType}</Descriptions.Item>
            <Descriptions.Item label="Card Type">{product.cardType ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="Rule Description" span={3}>
              {product.ruleDesc ?? '-'}
            </Descriptions.Item>

            {/* <Descriptions.Item label="Provider Last Modified">
                            {product.providerLastModifiedAt ?? '-'}
                        </Descriptions.Item> */}
          </Descriptions>
        </Card>

        <Card title="Internal Information">
          <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
            <Form.Item name="internalName" label="Internal Name">
              <Input maxLength={255} placeholder="Enter internal name" />
            </Form.Item>

            <Form.Item name="isActive" label="Active Status" valuePropName="checked">
              <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
            </Form.Item>

            <Form.Item
              name="internalDescription"
              label="Internal Description"
              className="md:col-span-2"
            >
              <TextArea rows={3} maxLength={2000} showCount />
            </Form.Item>

            <Form.Item name="internalNotes" label="Internal Notes" className="md:col-span-2">
              <TextArea rows={4} maxLength={5000} showCount />
            </Form.Item>
          </div>
        </Card>

        <Card title={`Pricing Configuration (${product.pricingMode})`}>
          <Descriptions column={{ xs: 1, sm: 2, lg: 3 }}>
            <Descriptions.Item label="Net Price">
              {product.providerCurrency} {product.netPrice}
            </Descriptions.Item>
            <Descriptions.Item label="Markup Multiplier">
              {product.markupMultiplier}
            </Descriptions.Item>
            <Descriptions.Item label="Selling Price">
              {product.sellingCurrency} {product.sellingPrice}
            </Descriptions.Item>
          </Descriptions>
          <Text type="secondary">
            Pricing can only be changed through the Edit Price action on the product listing page.
          </Text>
        </Card>

        <Card title="Synchronization Information">
          <Descriptions column={{ xs: 1, sm: 2, lg: 3 }}>
            <Descriptions.Item label="Synced At">{product.syncedAt ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="Created At">{product.createdAt}</Descriptions.Item>
            <Descriptions.Item label="Updated At">{product.updatedAt}</Descriptions.Item>
          </Descriptions>
        </Card>
      </Form>
    </div>
  );
}
