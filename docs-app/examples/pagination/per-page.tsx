import { useState } from 'react';
import { Pagination } from '@wovenui/react/components/pagination';

const total = 430;

export default function PerPageExample() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);

  const changeLimit = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };

  return <Pagination page={page} limit={limit} total={total} onPageChange={setPage} onLimitChange={changeLimit} />;
}
