import { useState } from 'react';
import { Pagination } from '@wovenui/react/components/pagination';

const total = 430;

export default function BasicExample() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);

  return <Pagination page={page} limit={limit} total={total} onPageChange={setPage} />;
}
