// app/error.tsx
'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error('🔥 خطا:', error);
  }, [error]);

  return (
    <html>
      <body className="flex flex-col items-center justify-center min-h-screen bg-white text-red-600">
        <h2 className="text-2xl font-bold">مشکلی پیش آمده 😞</h2>
        <p className="mt-2">{error.message}</p>
        <button
          onClick={reset}
          className="mt-6 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          تلاش مجدد
        </button>
      </body>
    </html>
  );
}
