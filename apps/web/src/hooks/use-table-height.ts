import { useEffect, useRef, useState } from 'react';

export function useTableHeight(offset = 115) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tableHeight, setTableHeight] = useState(0);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      setTableHeight(Math.max(0, entry.contentRect.height - offset));
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, [offset]);

  return {
    containerRef,
    tableHeight,
  };
}
