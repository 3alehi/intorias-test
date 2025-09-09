import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

interface CategoryBoxProps {
  title: string;
  icon: string;  
  parent_id: string;
  id: string;
}

export default function CategoryBox({ title, icon, parent_id, id }: CategoryBoxProps) {
  return (
    <Link 
      href={`/category/${parent_id != null ? `${parent_id}?categories=${id}` : id}`} 
      className="bg-[#F7F7F7] rounded-lg flex flex-col items-center justify-center transition-transform duration-300 ease-in-out hover:scale-105
                "
    >
      <Image 
        style={{
          mixBlendMode: 'multiply',  
          backgroundColor: 'transparent', 
        }}
        width={96}
        height={96}
        className="object-cover bg-transparent max-md:w-[50px]
                   aspect-square" 
        src={icon}  
        alt={title}  
      />
      <p className="mt-2 text-lg text-customGray font-normal text-center pb-2
                   sm:text-sm 
                   max-md:text-[10px] max-md:mt-1">
        {title}
      </p>
    </Link>
  );
}
