import { useState } from 'react';
import { Pagination } from '@wovenui/react/components/pagination';

export default function LongRangeExample() {
  const [page, setPage] = useState(3);

  return <Pagination page={page} perPage={10} total={240} onPageChange={setPage} />;
}
