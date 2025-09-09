"use client";
import Comment from "@/components/Comment";
;
import React from "react";

export default function page() {

  // const {
  //   data: dataComment,
  //   isLoading: isLoadingComment,
  //   refetch: refetchComment,
  // } = useQuery({
  //   queryKey: ["getComment", id],
  //   queryFn: () => getProductComments(Number(id)),
  // });


  return (
   <div>
    <Comment/>
   </div>
  );
}
