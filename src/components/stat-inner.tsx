import type { ReactNode } from 'react';
import { hasNode } from '../utils/-nodes';

export interface StatInnerProps {
  icon?: ReactNode;
  label?: ReactNode;
  value?: ReactNode;
  delta?: ReactNode;
  deltaClass: string;
  content?: ReactNode;
}

// Shared body of the div and anchor modes of Stat. Documented under Stat. The kit stat has no
// icon or content part, so those carry no kit class.
export function StatInner({ icon, label, value, delta, deltaClass, content }: StatInnerProps) {
  const showIcon = typeof icon === 'string' ? icon !== '' : hasNode(icon);

  return (
    <>
      {showIcon && (
        <span aria-hidden="true" data-test-wu-stat-icon="">
          {icon}
        </span>
      )}
      {label ? (
        <span className="wu-stat-label" data-test-wu-stat-label="">
          {label}
        </span>
      ) : null}
      <span className="wu-stat-value" data-test-wu-stat-value="">
        {value}
      </span>
      {delta ? (
        <span className={deltaClass} data-test-wu-stat-delta="">
          {delta}
        </span>
      ) : null}
      {hasNode(content) && <div data-test-wu-stat-content="">{content}</div>}
    </>
  );
}
