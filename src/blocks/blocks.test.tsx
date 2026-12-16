// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { createElement, type ComponentType } from "react";
import { components, blockTypes, ensureWatermark, sectionsOf } from "./registry";
import { InvitationShell, defaultRootProps } from "./root";

beforeAll(() => {
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  // motion's whileInView and the bottom nav both need these
  (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = IO;
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
});
afterEach(cleanup);

const puck = (metadata: Record<string, unknown> = {}, isEditing = false) => ({ isEditing, metadata, renderDropZone: () => null, dragRef: null });

function renderBlock(type: string, props: Record<string, unknown>, metadata?: Record<string, unknown>, isEditing = false) {
  const cfg = (components as unknown as Record<string, { render: ComponentType<Record<string, unknown>> }>)[type];
  return render(
    <InvitationShell theme={defaultRootProps.theme} lang="id" desktop="tengah">
      {createElement(cfg.render, { ...props, id: `${type}-1`, puck: puck(metadata, isEditing) })}
    </InvitationShell>,
  );
}

/** Blank every string, empty every array; keep enums/booleans/numbers. */
function emptied(v: unknown): unknown {
  if (typeof v === "string") return "";
  if (Array.isArray(v)) return [];
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "gaya" || k === "animasi" ? x : emptied(x)]));
  return v;
}

const defaults = (type: string) => (components as unknown as Record<string, { defaultProps: Record<string, unknown> }>)[type].defaultProps;

describe("block registry", () => {
  it("has the 20 planned block types (19 content + watermark)", () => {
    expect(blockTypes).toHaveLength(20);
    expect(blockTypes).toContain("Watermark");
  });

  it.each(blockTypes)("%s renders with its default props", (type) => {
    expect(() => renderBlock(type, defaults(type))).not.toThrow();
  });

  it.each(blockTypes)("%s renders with every optional text and list empty", (type) => {
    expect(() => renderBlock(type, emptied(defaults(type)) as Record<string, unknown>)).not.toThrow();
  });

  it.each(blockTypes)("%s renders inside the editor", (type) => {
    expect(() => renderBlock(type, defaults(type), {}, true)).not.toThrow();
  });
});

describe("empty optional content hides the block", () => {
  it.each(["Quote", "Gallery", "Gift", "Events", "LoveStory", "LiveStream", "Video", "AlsoInviting"])("%s leaves no section when emptied", (type) => {
    const { container } = renderBlock(type, emptied(defaults(type)) as Record<string, unknown>);
    expect(container.querySelector("section")).toBeNull();
  });
});

describe("guest name on the cover", () => {
  it("shows the guest from the link", () => {
    renderBlock("Cover", defaults("Cover"), { guest: { name: "Bu Sri Wahyuni", code: "abc234", qrToken: "t" } });
    expect(screen.getByText("Bu Sri Wahyuni")).toBeTruthy();
  });
  it("falls back to a generic greeting when the code is unknown", () => {
    renderBlock("Cover", defaults("Cover"), { guest: null });
    expect(screen.getByText("Bapak/Ibu/Saudara/i")).toBeTruthy();
  });
});

describe("watermark", () => {
  it("links to the configured site", () => {
    renderBlock("Watermark", defaults("Watermark"), { watermarkUrl: "https://jejakzaidan.vercel.app" });
    const a = screen.getByRole("link", { name: /Jejak Undangan/ }) as HTMLAnchorElement;
    expect(a.href).toBe("https://jejakzaidan.vercel.app/");
  });
  it("cannot be deleted or dragged in the editor", () => {
    expect(components.Watermark.permissions).toMatchObject({ delete: false, drag: false });
  });
  it("ensureWatermark appends a missing mark and moves a misplaced one last", () => {
    const a = ensureWatermark({ content: [{ type: "Hero", props: { id: "h" } }] });
    expect(a.content.at(-1)?.type).toBe("Watermark");
    const b = ensureWatermark({ content: [{ type: "Watermark", props: { id: "w" } }, { type: "Hero", props: { id: "h" } }] });
    expect(b.content.map((x) => x.type)).toEqual(["Hero", "Watermark"]);
  });
});

describe("sectionsOf", () => {
  it("lists navigable blocks in order and skips the rest", () => {
    const s = sectionsOf({
      content: [
        { type: "Cover", props: { id: "c" } },
        { type: "Hero", props: { id: "h" } },
        { type: "Divider", props: { id: "d" } },
        { type: "Rsvp", props: { id: "r" } },
      ],
    });
    expect(s).toEqual([
      { id: "h", type: "Hero" },
      { id: "r", type: "Rsvp" },
    ]);
  });
});
