// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { templates, docFromTemplate } from "./index";
import { blockTypes, normalizeDoc } from "@/blocks/registry";
import type { Data } from "@puckeditor/core";

describe("templates", () => {
  it("ships three wedding templates", () => {
    expect(templates.map((t) => t.id)).toEqual(["klasik-cat-air", "rustic", "modern"]);
  });

  it.each(templates.map((t) => [t.id, t] as const))("%s uses only registered blocks and ends with the watermark", (_, t) => {
    for (const b of t.doc.content) expect(blockTypes).toContain(b.type);
    expect(t.doc.content.at(-1)?.type).toBe("Watermark");
  });

  it.each(templates.map((t) => [t.id, t] as const))("%s has unique block ids", (_, t) => {
    const ids = t.doc.content.map((b) => b.props.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("docFromTemplate returns an independent copy", () => {
    const a = docFromTemplate("rustic")!;
    a.content.pop();
    expect(docFromTemplate("rustic")!.content.at(-1)?.type).toBe("Watermark");
    expect(docFromTemplate("nope")).toBeNull();
  });
});

describe("normalizeDoc", () => {
  it("fills missing props from block defaults, keeping overrides and nested style", () => {
    const doc = normalizeDoc({
      root: { props: {} },
      content: [{ type: "Couple", props: { id: "c1", bingkai: "bulat", gaya: { latar: "surface" } } }],
      zones: {},
    } as unknown as Data);
    const c = doc.content[0].props as Record<string, unknown> & { gaya: Record<string, unknown> };
    expect(c.bingkai).toBe("bulat");
    expect(c.judul).toBe("Yang berbahagia");
    expect(c.gaya).toMatchObject({ latar: "surface", jarak: "normal" });
    expect((doc.root.props as { theme?: unknown }).theme).toBeTruthy();
    expect(doc.content.at(-1)?.type).toBe("Watermark");
  });

  it("drops blocks whose type no longer exists", () => {
    const doc = normalizeDoc({ root: { props: {} }, content: [{ type: "Ghost", props: { id: "g" } }], zones: {} } as unknown as Data);
    expect(doc.content.map((b) => b.type)).toEqual(["Watermark"]);
  });
});
