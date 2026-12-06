import { Spinner } from '@wovenui/react/components/spinner';

export default function SpinnerColorExample() {
  return (
    <>
      <Spinner />
      <span className="text-brand">
        <Spinner />
      </span>
    </>
  );
}
