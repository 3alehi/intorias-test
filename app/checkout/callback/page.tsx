import CallbackContent from "@/components/CheckoutCallback/CallbackClinet";
import CallbackContentSkeleton from "@/components/Skeleton/Payment";
import { Suspense } from "react";

export default function CallbackPage() {
  return (
    <Suspense fallback={<CallbackContentSkeleton/>}>
      <CallbackContent />
    </Suspense>
  );
}
