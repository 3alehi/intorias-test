import Link from 'next/link';
import React from 'react'

export default function Tag({ tag }: { tag: { name: string; id: number } }) {
  
  return (
    <Link href={`/mag/tag/${tag.id}/${tag.name}`}
      className={`px-4 py-2 text-customGray text-lg font-light rounded-2xl max-md:text-xs bg-lightBlueGray flex items-center ${
        !tag && "invisible"
      }`}
    >
      # {tag.name}
    </Link>
  );
}
