 "use client";

import React from "react";
import BoxMag from "@/components/Mag/BoxMag";
import { Post } from "@/utils/api/wpApi";

export default function StickySection({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;

  const [firstPost, ...restPosts] = posts;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 max-md:p-0">
      {firstPost && (
        <div className="md:col-span-2 max-md:-mx-4 h-[400px] md:h-[600px] max-md:h-[314px]">
          <BoxMag post={firstPost} rounded={false} />
        </div>
      )}

      {restPosts.length > 0 && (
        <div className="md:col-span-2 grid grid-rows-3 max-md:grid-rows-2 md:grid-rows-2 gap-4 max-md:h-auto">
          {restPosts[0] && <BoxMag post={restPosts[0]} show={false} />}
          <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
            {restPosts.slice(1).map((post) => (
              <BoxMag key={post.id} post={post} show={false} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
