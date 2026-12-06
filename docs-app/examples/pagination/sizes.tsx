import { useState } from 'react';
import { Pagination } from '@wovenui/react/components/pagination';

const total = 430;

export default function SizesExample() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);

  const changeLimit = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };

  return (
    <>
      <Pagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        onLimitChange={changeLimit}
        size="xs"
        data-test-woven-pagination-size="xs"
      />
      <Pagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        onLimitChange={changeLimit}
        size="sm"
        data-test-woven-pagination-size="sm"
      />
      <Pagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        onLimitChange={changeLimit}
        data-test-woven-pagination-size="md"
      />
      <Pagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        onLimitChange={changeLimit}
        size="lg"
        data-test-woven-pagination-size="lg"
      />
    </>
  );
}
