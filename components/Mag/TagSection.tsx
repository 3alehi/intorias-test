"use client";

import React from "react";
import ClientTag from "./ClientTag";

export default function TagSection({ tags }: { tags: { id: number; name: string }[] }) {
  if (tags.length === 0) return null;
  return <ClientTag tags={tags} />;
}
