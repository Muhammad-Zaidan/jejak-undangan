"use client";

import { useMemo } from "react";
import { Render, type Data } from "@puckeditor/core";
import { normalizeDoc, puckConfig, sectionsOf } from "@/blocks/registry";
import type { InvitationRuntime } from "@/blocks/context";

export function InvitationRenderer({ doc, runtime }: { doc: Data; runtime: Omit<InvitationRuntime, "sections"> }) {
  const data = useMemo(() => normalizeDoc(doc), [doc]);
  const metadata = useMemo(() => ({ ...runtime, sections: sectionsOf(data) }), [runtime, data]);
  return <Render config={puckConfig} data={data} metadata={metadata} />;
}
