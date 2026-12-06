import { Link, useParams } from 'react-router';
import { Alert } from '@wovenui/react/components/alert';

// The child route a link cell opens: /docs/recipes/:record.
export default function RecordPage() {
  const { record } = useParams();

  return (
    <Alert
      variant="info"
      title={`Record ${record}`}
      description="A link cell opened the recipes/:record child route with this row's id. In an app this route renders the record's detail page."
      data-test-recipes-record=""
      actions={
        <Link to="/docs/recipes/" className="wu-btn sm">
          Close
        </Link>
      }
    />
  );
}
