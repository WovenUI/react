import { useState } from 'react';
import { Pagination } from '@wovenui/react/components/pagination';

export default function EmptyExample() {
  const [page, setPage] = useState(1);

  return <Pagination page={page} perPage={50} total={0} onPageChange={setPage} />;
}
