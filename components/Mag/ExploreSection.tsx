import React from "react";
import Explore from "./Explore";
import { PostWithImages } from "@/utils/api/wpApi";

export default function ExploreSection({ postsWithImages }: { postsWithImages: PostWithImages[] }) {
  if (postsWithImages.length === 0) return null;

  return (
    <div className="w-full my-20 bg-[#202125] py-19">
      <div className="container mx-auto">
        <Explore postsWithImages={postsWithImages} />
      </div>
    </div>
  );
}
