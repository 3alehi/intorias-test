// app/mag/new-blog/page.tsx
import Breadcrumb from "@/components/Breadcrumb";
import TagPage from "@/components/Mag/TagPage";
import { Suspense } from "react";

export default function NewBlogPage() {
  return (
    <Suspense
      fallback={<div className="text-center py-10">در حال بارگذاری...</div>}
    >
      <div className="container">
        <Breadcrumb
          showMobile={false}
          items={[{ label: "اخبار و مقالات", href: "" }]}
        />
        <TagPage />
      </div>
    </Suspense>
  );
}
