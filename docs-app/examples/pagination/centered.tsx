import { useState } from 'react';
import { Pagination } from '@wovenui/react/components/pagination';

export default function CenteredExample() {
  const [page, setPage] = useState(1);

  return <Pagination className="flex center" page={page} limit={50} total={430} onPageChange={setPage} />;
}
