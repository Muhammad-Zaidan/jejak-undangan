"use client";

import type { ComponentConfig, PuckContext } from "@puckeditor/core";
import { runtimeOf, useLook } from "./context";
import { Ornament } from "./ornaments";
import { JejakLogo } from "@/components/app/Brand";

export { WATERMARK_TYPE } from "@/lib/doc";

export interface WatermarkProps {
  terimaKasih: string;
  nama: string;
}

export function WatermarkView({ url, thanks, names }: { url: string; thanks?: string; names?: string }) {
  const { theme } = useLook();
  let host = url;
  try {
    host = new URL(url).host;
  } catch {}
  return (
    <footer className="px-6 pb-28 pt-20 text-center" data-watermark="">
      {thanks ? <p className="mx-auto max-w-md leading-relaxed opacity-85">{thanks}</p> : null}
      {names ? <p className="script mt-6 text-4xl">{names}</p> : null}
      <Ornament kind={theme.ornament === "none" ? "deco" : theme.ornament} className="mx-auto mt-10 w-32 opacity-60" />
      <a
        href={url}
        target="_blank"
        rel="noopener"
        aria-label={`Dibuat dengan Jejak Undangan oleh ${host}`}
        className="mt-6 inline-flex flex-col items-center gap-2 text-xs opacity-70 transition-opacity hover:opacity-100"
      >
        <span className="inline-flex items-center gap-1.5">
          Dibuat dengan <JejakLogo className="h-[0.72rem]" /> Undangan
        </span>
        <span className="underline decoration-1 underline-offset-4">{host}</span>
      </a>
    </footer>
  );
}

function Watermark({ terimaKasih, nama, puck }: WatermarkProps & { puck: PuckContext }) {
  const rt = runtimeOf(puck?.metadata);
  return <WatermarkView url={rt.watermarkUrl} thanks={terimaKasih} names={nama} />;
}

export const watermarkConfig: ComponentConfig<WatermarkProps> = {
  label: "Penutup dan tanda pembuat",
  fields: {
    terimaKasih: { type: "textarea", label: "Kalimat terima kasih" },
    nama: { type: "text", label: "Nama penutup" },
  },
  defaultProps: {
    terimaKasih: "Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.",
    nama: "Nadia & Fawwaz",
  },
  permissions: { delete: false, duplicate: false, drag: false },
  render: Watermark,
};
