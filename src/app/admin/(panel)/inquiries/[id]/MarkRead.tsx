"use client";

import { useEffect } from "react";
import { markInquiryRead } from "../actions";

/** Marks the inquiry read once it is actually displayed (not on link prefetch). */
export function MarkRead({ id }: { id: number }) {
  useEffect(() => {
    markInquiryRead(id);
  }, [id]);
  return null;
}
