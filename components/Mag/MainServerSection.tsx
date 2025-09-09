import React from "react";
import BoxMag from "@/components/Mag/BoxMag";
import ClientBlog from "@/components/Mag/ClientBlog";
import ClientTag from "@/components/Mag/ClientTag";
import Link from "next/link";
import { getLatestPosts, getStickyPosts, getTags } from "@/utils/api/wpApi";
export default async function MainServerSection() {
  const stickyPosts = await getStickyPosts();
  const latestPosts = await getLatestPosts();
  const tags = await getTags();

  const [firstPost, ...restPosts] = stickyPosts.slice(0, 4);
  const lastPost = latestPosts[0];

  return (
    <div className="container mx-auto max-md:px-4">
      {stickyPosts.length > 0 && (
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
      )}

      {tags.length > 0 && <ClientTag tags={tags} />}
      {latestPosts.length > 0 && <ClientBlog latestPosts={latestPosts} />}

      {lastPost && (
        <Link
          href={`/mag/${lastPost.id}/${lastPost.title}`}
          className="w-full max-md:mt-5 mt-20 h-[274px] max-md:h-[150px] rounded-3xl relative flex items-center p-6 text-white max-md:flex-col max-md:justify-end"
          style={{
            backgroundImage: `url(${lastPost.thumbnail})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-black/50 rounded-3xl"></div>

          <div className="relative z-10 max-w-2xl max-md:w-full max-md:mb-4 max-md:text-center">
            <h2
              className="text-3xl font-bold mb-2 max-md:text-xl"
              dangerouslySetInnerHTML={{ __html: lastPost.title }}
            />
            <p
              className="text-lg max-md:hidden"
              dangerouslySetInnerHTML={{ __html: lastPost.excerpt }}
            />
          </div>
        </Link>
      )}
    </div>
  );
}
