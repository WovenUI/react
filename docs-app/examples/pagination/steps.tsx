import { useState } from 'react';
import { Pagination } from '@wovenui/react/components/pagination';

export default function StepsExample() {
  const [page, setPage] = useState(1);
  const previous = () => {
    setPage(Math.max(1, page - 1));
  };

  const next = () => {
    setPage(Math.min(9, page + 1));
  };

  return <Pagination page={page} perPage={10} total={90} onPrevious={previous} onNext={next} onPageChange={setPage} />;
}
