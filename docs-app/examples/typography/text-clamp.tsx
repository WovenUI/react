import { Text } from '@wovenui/react/components/text';

const LONG_TEXT =
  'This unit includes a fully equipped kitchen, two parking bays, access to the riverside walk, and a maintenance package covering HVAC servicing twice a year plus emergency plumbing support around the clock, with a dedicated concierge desk in the lobby.';

export default function TextClampExample() {
  return (
    <>
      <Text truncate text={LONG_TEXT} />
      <Text clamp="2" text={LONG_TEXT} />
      <Text clamp="3" text={LONG_TEXT} />
    </>
  );
}
