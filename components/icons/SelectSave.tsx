import React from 'react';

interface Props {
  className?: string;
}

export default function SelectSave({ className }: Props) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 3C0 1.375 1.3125 0 3 0H21C22.625 0 24 1.375 24 3V30.5C24 31.375 23.3125 32 22.4375 32C22.125 32 21.8125 31.9375 21.5625 31.75L12 25L2.375 31.75C2.125 31.9375 1.8125 32 1.5 32C0.625 32 0 31.375 0 30.5V3Z"
        fill="#36BABB"
      />
    </svg>
  );
}
