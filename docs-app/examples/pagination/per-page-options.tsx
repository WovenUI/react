import { useState } from 'react';
import { Pagination } from '@wovenui/react/components/pagination';

const total = 87;

export default function PerPageOptionsExample() {
  const [page, setPage] = useState(2);

  const setLimit = () => {
    setPage(1);
  };

  return (
    <Pagination
      page={page}
      perPage={10}
      total={total}
      perPageOptions={[10, 20, 30]}
      onPageChange={setPage}
      onPerPageChange={setLimit}
      size="sm"
    />
  );
}
