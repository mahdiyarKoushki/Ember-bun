import React from 'react';

export function FlameIcon({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 12 16"
      fill="none"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path
        d="M6 0c1 3 5 5 5 9.5A5 5 0 0 1 1 9.5C1 7 3 6 3 3.5 4.5 5 4.8 6 5 7 6 5 6.5 3 6 0z"
        fill="#E3B23C"
      />
    </svg>
  );
}

export function SearchOutlineIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      className={className}
      width="100%"
      height="100%"
    >
      <circle cx="10.5" cy="10.5" r="7" stroke="currentColor" strokeWidth="1.8" />
      <line
        x1="16"
        y1="16"
        x2="22"
        y2="22"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** RTL-directed left arrow matching the 22x12 spec */
export function RtlArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 22 12"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ width: 'calc(20 * var(--u))', height: 'calc(11 * var(--u))', minWidth: 16, minHeight: 10 }}
    >
      <path
        d="M22 6H2M7 1L2 6l5 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronLeftIcon() {
  return (
    <svg
      viewBox="0 0 26 44"
      fill="none"
      aria-hidden="true"
      style={{ width: 'calc(20 * var(--u))', height: 'calc(40 * var(--u))' }}
    >
      <path
        d="M24 2L3 22l21 20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronRightIcon() {
  return (
    <svg
      viewBox="0 0 26 44"
      fill="none"
      aria-hidden="true"
      style={{ width: 'calc(20 * var(--u))', height: 'calc(40 * var(--u))' }}
    >
      <path
        d="M2 2l21 20L2 42"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChatBubbleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ width: '44%', height: '44%' }}
    >
      <path
        d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z"
        stroke="#17130F"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}
