"use client";

import { createContext, useContext } from "react";
import type { Theme } from "@/theme/types";
import type { Lang } from "./i18n";

export interface InvitationRuntime {
  invitationId: string | null;
  slug: string | null;
  guest: { name: string; code: string; qrToken: string } | null;
  /** id + label of each block that should appear in the bottom navigation */
  sections: { id: string; type: string }[];
  watermarkUrl: string;
}

export interface InvitationLook {
  theme: Theme;
  lang: Lang;
}

export const LookContext = createContext<InvitationLook | null>(null);

export function useLook(): InvitationLook {
  const v = useContext(LookContext);
  if (!v) throw new Error("useLook outside invitation root");
  return v;
}

export function runtimeOf(metadata: Record<string, unknown> | undefined): InvitationRuntime {
  const m = (metadata ?? {}) as Partial<InvitationRuntime>;
  return {
    invitationId: m.invitationId ?? null,
    slug: m.slug ?? null,
    guest: m.guest ?? null,
    sections: m.sections ?? [],
    watermarkUrl: m.watermarkUrl ?? "https://jejakzaidan.vercel.app",
  };
}

/** Fired by the cover when the guest opens the invitation; music listens for it. */
export const OPEN_EVENT = "jejak:open";
