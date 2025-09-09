"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Explore = dynamic(() => import("@/components/Mag/Explore"), {
  ssr: false,
  loading: () => <div className="text-white text-center py-10">در حال بارگذاری...</div>,
});

export default function ClientPart() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch("/api/mag-explore")
      .then((res) => res.json())
      .then(setPosts);
  }, []);

  if (posts.length === 0) return null;

  return (
    <div className="w-full my-20 bg-[#202125] py-19">
      <div className="container mx-auto">
        <Explore postsWithImages={posts} />
      </div>
    </div>
  );
}


