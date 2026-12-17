"use client";

import { useEffect } from "react";
import { startVisitTracking } from "@/lib/visitTracking";

export default function VisitTracker() {
  useEffect(startVisitTracking, []);
  return null;
}
