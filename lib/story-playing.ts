"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the homepage story is on screen.
 *
 * What else moves on the page holds back while it is: the testimonials
 * further down, and the WhatsApp button, which would cover the clocks.
 * components/story/motion.ts sets it.
 */

let playing = false;
const listeners = new Set<() => void>();

export function setStoryPlaying(on: boolean) {
  if (on === playing) return;
  playing = on;
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
};

export const useStoryPlaying = () =>
  useSyncExternalStore(
    subscribe,
    () => playing,
    () => false
  );
