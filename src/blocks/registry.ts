import type { Config, Data } from "@puckeditor/core";
import { coverConfig } from "./cover";
import { musicConfig } from "./music";
import { heroConfig } from "./hero";
import { alsoInvitingConfig, dividerConfig, dressCodeConfig, quoteConfig, textConfig, videoConfig } from "./content";
import { countdownConfig } from "./countdown";
import { coupleConfig } from "./couple";
import { eventsConfig } from "./events";
import { galleryConfig } from "./gallery";
import { giftConfig } from "./gift";
import { rsvpConfig } from "./rsvp";
import { wishesConfig } from "./wishes";
import { bottomNavConfig, NAV_TYPES } from "./nav";
import { loveStoryConfig } from "./story";
import { liveStreamConfig } from "./live";
import { WATERMARK_TYPE, watermarkConfig } from "./watermark";
import { rootConfig } from "./root";

export const components = {
  Cover: coverConfig,
  Music: musicConfig,
  Hero: heroConfig,
  Quote: quoteConfig,
  Text: textConfig,
  Countdown: countdownConfig,
  Couple: coupleConfig,
  LoveStory: loveStoryConfig,
  Events: eventsConfig,
  LiveStream: liveStreamConfig,
  Gallery: galleryConfig,
  Video: videoConfig,
  DressCode: dressCodeConfig,
  AlsoInviting: alsoInvitingConfig,
  Gift: giftConfig,
  Rsvp: rsvpConfig,
  Wishes: wishesConfig,
  Divider: dividerConfig,
  BottomNav: bottomNavConfig,
  Watermark: watermarkConfig,
};

export type BlockType = keyof typeof components;
export const blockTypes = Object.keys(components) as BlockType[];

export const puckConfig = {
  root: rootConfig,
  categories: {
    pembuka: { title: "Pembuka", components: ["Cover", "Hero", "Music", "Countdown", "Quote"] },
    mempelai: { title: "Mempelai dan kisah", components: ["Couple", "LoveStory", "Gallery", "Video"] },
    acara: { title: "Acara", components: ["Events", "LiveStream", "DressCode", "AlsoInviting"] },
    tamu: { title: "Interaksi tamu", components: ["Rsvp", "Wishes", "Gift"] },
    tata: { title: "Tata letak", components: ["Text", "Divider", "BottomNav", "Watermark"] },
  },
  components,
} as unknown as Config;

/** Blocks the bottom navigation can point at, in document order. */
export function sectionsOf(doc: Pick<Data, "content">): { id: string; type: string }[] {
  return (doc.content ?? [])
    .filter((b) => b.type in NAV_TYPES && typeof b.props?.id === "string")
    .map((b) => ({ id: b.props.id as string, type: b.type }));
}

/**
 * The maker's mark is not optional: if a document lacks the Watermark block
 * (old data, hand-edited JSON) it is appended; if it is not last it is moved last.
 */
export function ensureWatermark<D extends Pick<Data, "content">>(doc: D): D {
  const content = [...(doc.content ?? [])];
  const idx = content.findIndex((b) => b.type === WATERMARK_TYPE);
  const mark = idx >= 0 ? content.splice(idx, 1)[0] : { type: WATERMARK_TYPE, props: { id: "watermark", ...watermarkConfig.defaultProps } };
  content.push(mark);
  return { ...doc, content };
}
