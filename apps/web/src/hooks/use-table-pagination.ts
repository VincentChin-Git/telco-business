import { useState } from 'react';

export function useTablePagination(defaultPageSize = 10) {
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const pagination = {
    current,
    pageSize,
    showSizeChanger: true,
    showTotal: (total: number) => `Total ${total} currencies`,
    onChange: (page: number, newPageSize: number) => {
      setCurrent(page);
      setPageSize(newPageSize);
    },
    styles: { root: { marginRight: '16px' } },
  };

  const getRowNumber = (index: number) => (current - 1) * pageSize + index + 1;

  return {
    pagination,
    getRowNumber,
  };
}
