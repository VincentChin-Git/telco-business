import { useEffect } from 'react';
import { App, Form, Input, Modal } from 'antd';
import type { CurrencyResponse } from '@telco/shared';
import { createCurrencyRequestSchema, updateCurrencyRequestSchema } from '@telco/shared';

import { useCreateCurrency, useUpdateCurrency } from '../currency.query';

interface CurrencyFormProps {
  open: boolean;
  currency?: CurrencyResponse;
  onClose: () => void;
  onSuccess: () => void;
}

interface CurrencyFormValues {
  fromCurrency: string;
  toCurrency: string;
  exchangeRate: string;
}

export function CurrencyForm({ open, currency, onClose, onSuccess }: CurrencyFormProps) {
  const [form] = Form.useForm<CurrencyFormValues>();
  const { message } = App.useApp();

  const createMutation = useCreateCurrency();
  const updateMutation = useUpdateCurrency();

  const isEditing = Boolean(currency);
  const isPending = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;

    form.resetFields();

    if (currency) {
      form.setFieldsValue({
        fromCurrency: currency.fromCurrency,
        toCurrency: currency.toCurrency,
        exchangeRate: currency.exchangeRate,
      });
    }
  }, [open, currency, form]);

  const handleSubmit = async (values: CurrencyFormValues) => {
    const payload = {
      fromCurrency: values.fromCurrency.trim().toUpperCase(),
      toCurrency: values.toCurrency.trim().toUpperCase(),
      exchangeRate: values.exchangeRate.trim(),
    };

    const validation = isEditing
      ? updateCurrencyRequestSchema.safeParse(payload)
      : createCurrencyRequestSchema.safeParse(payload);

    if (!validation.success) {
      message.error(validation.error.issues[0]?.message ?? 'Invalid form data.');
      return;
    }

    try {
      if (isEditing) {
        await updateMutation.mutateAsync(validation.data);
        message.success('Exchange rate updated successfully.');
      } else {
        await createMutation.mutateAsync(validation.data);
        message.success('Currency created successfully.');
      }

      onSuccess();
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'Unable to save currency.');
    }
  };

  return (
    <Modal
      title={isEditing ? 'Update Exchange Rate' : 'Add Currency'}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={isPending}
      okText={isEditing ? 'Update' : 'Create'}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark="optional">
        <Form.Item
          name="fromCurrency"
          label="From Currency"
          rules={[
            { required: true, message: 'Please enter the source currency.' },
            {
              pattern: /^[A-Z]{3}$/,
              message: 'Enter a valid 3-letter currency code.',
            },
          ]}
          normalize={(value: string) => value?.toUpperCase()}
        >
          <Input placeholder="USD" maxLength={3} disabled={isEditing} />
        </Form.Item>

        <Form.Item
          name="toCurrency"
          label="To Currency"
          rules={[
            { required: true, message: 'Please enter the target currency.' },
            {
              pattern: /^[A-Z]{3}$/,
              message: 'Enter a valid 3-letter currency code.',
            },
          ]}
          normalize={(value: string) => value?.toUpperCase()}
        >
          <Input placeholder="MYR" maxLength={3} disabled={isEditing} />
        </Form.Item>

        <Form.Item
          name="exchangeRate"
          label="Exchange Rate"
          rules={[{ required: true, message: 'Please enter the exchange rate.' }]}
        >
          <Input placeholder="4.00000000" inputMode="decimal" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
