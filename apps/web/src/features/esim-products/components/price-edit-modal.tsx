import { useEffect } from 'react';
import { Button, Form, Input, message, Modal, Switch } from 'antd';

import type { EsimProductResponse, UpdateEsimProductRequest } from '@telco/shared';

import { useUpdateEsimProduct } from '../esim-product.query';
import { useCurrencies } from '../../currencies/currency.query';
import { LoadingOutlined } from '@ant-design/icons';

interface PriceEditModalProps {
  open: boolean;
  product: EsimProductResponse | null;
  onClose: () => void;
}

interface PriceFormValues {
  pricingMode: 'AUTOMATIC' | 'MANUAL';
  markupMultiplier: string;
  sellingPrice: string;
}

export function PriceEditModal({ open, product, onClose }: PriceEditModalProps) {
  const [form] = Form.useForm<PriceFormValues>();
  const updateProduct = useUpdateEsimProduct();

  const pricingMode = Form.useWatch('pricingMode', form);
  const { data: currencyReponse, isLoading: isCurrenciesLoading } = useCurrencies(
    { page: 1, pageSize: 200 },
    open,
  );
  const exchangeRateData = currencyReponse?.data.find(
    (currency) =>
      currency.fromCurrency === product?.providerCurrency && currency.toCurrency === 'MYR',
  );
  useEffect(() => {
    if (!open || !product) return;

    form.setFieldsValue({
      pricingMode: product.pricingMode,
      markupMultiplier: product.markupMultiplier,
      sellingPrice: product.sellingPrice,
    });
  }, [form, open, product]);

  const handleSubmit = async (values: PriceFormValues) => {
    if (!product) return;

    const payload: UpdateEsimProductRequest = {
      pricingMode: values.pricingMode,
      markupMultiplier: values.markupMultiplier,
      ...(values.pricingMode === 'MANUAL' ? { sellingPrice: values.sellingPrice } : {}),
    };

    try {
      await updateProduct.mutateAsync({
        id: product.id,
        payload,
      });

      message.success('Product pricing updated successfully.');
      onClose();
    } catch {
      message.error('Failed to update product pricing.');
    }
  };

  return (
    <Modal
      title="Edit Product Pricing"
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={updateProduct.isPending}
          onClick={() => form.submit()}
        >
          Save Changes
        </Button>,
      ]}
      destroyOnHidden
    >
      {product && (
        <>
          <div className="mb-5">
            <div className="font-medium">{product.productName}</div>
            <div className="text-gray-500">{product.productCode}</div>
          </div>
          <div className="mb-5">
            <div>
              Net Price:{' '}
              <span className=" font-bold">
                {product?.providerCurrency ?? ''} {product?.netPrice ?? ''}
              </span>
            </div>
            {(isCurrenciesLoading || exchangeRateData) && (
              <div>
                Exchange Rate:{' '}
                {isCurrenciesLoading ? (
                  <LoadingOutlined />
                ) : (
                  <span className=" font-bold">
                    1 {exchangeRateData?.fromCurrency} = {exchangeRateData?.exchangeRate}{' '}
                    {exchangeRateData?.toCurrency}
                  </span>
                )}
              </div>
            )}
          </div>
        </>
      )}

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="pricingMode"
          label="Pricing Mode"
          valuePropName="checked"
          getValueProps={(value) => ({
            checked: value === 'AUTOMATIC',
          })}
          getValueFromEvent={(checked: boolean) => (checked ? 'AUTOMATIC' : 'MANUAL')}
        >
          <Switch checkedChildren="Automatic" unCheckedChildren="Manual" />
        </Form.Item>

        <Form.Item
          name="markupMultiplier"
          label="Markup Multiplier"
          rules={[
            { required: true, message: 'Enter a markup multiplier.' },
            {
              pattern: /^\d+(\.\d+)?$/,
              message: 'Enter a valid decimal number.',
            },
            {
              validator: (_, value) =>
                Number(value) > 0
                  ? Promise.resolve()
                  : Promise.reject(new Error('Must be greater than zero.')),
            },
          ]}
        >
          <Input placeholder="e.g. 1.5" />
        </Form.Item>

        <Form.Item
          name="sellingPrice"
          label="Selling Price (MYR)"
          rules={[
            {
              required: pricingMode === 'MANUAL',
              message: 'Enter a selling price.',
            },
            {
              pattern: /^\d+(\.\d+)?$/,
              message: 'Enter a valid decimal number.',
            },
          ]}
        >
          <Input disabled={pricingMode !== 'MANUAL'} placeholder="e.g. 12.50" />
        </Form.Item>

        {pricingMode === 'AUTOMATIC' && (
          <div className="text-sm text-gray-500">
            Selling price is calculated automatically using provider cost, markup multiplier and the
            active exchange rate.
          </div>
        )}
      </Form>
    </Modal>
  );
}
