import { useState } from 'react';
import { Icon } from '@wovenui/react/components/icon';

const COPIED_RESET = 1500;

const apiKey = 'woven_live_7f3a9c2e';

export default function CopyExample() {
  const [copied, setCopied] = useState(false);

  const copyClasses = copied ? 'wu-clipboard-copy is-copied' : 'wu-clipboard-copy';

  const copyKey = async () => {
    if (!navigator.clipboard) {
      return;
    }
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_RESET);
  };

  return (
    <div className={copyClasses}>
      <input className="wu-clipboard-copy__input" value={apiKey} readOnly aria-label="API key" />
      {copied && (
        <span className="wu-clipboard-copy__feedback" role="status">
          Copied
        </span>
      )}
      <button type="button" className="wu-clipboard-copy__button" aria-label="Copy API key" onClick={copyKey}>
        <Icon icon="copy" />
      </button>
    </div>
  );
}
