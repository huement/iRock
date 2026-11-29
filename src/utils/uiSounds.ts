import clickUrl from '../assets/audio/click.mp3?url';
import uiUrl from '../assets/audio/ui.mp3?url';
import whooshUrl from '../assets/audio/whoosh.mp3?url';

const sources = {
  click: clickUrl,
  ui: uiUrl,
  whoosh: whooshUrl,
} as const;

export type UiSound = keyof typeof sources;

const primed = new Set<UiSound>();

function prime(name: UiSound) {
  if (primed.has(name)) return;
  primed.add(name);
  const audio = new Audio(sources[name]);
  audio.preload = 'auto';
  audio.load();
}

export function preloadUiSounds() {
  (Object.keys(sources) as UiSound[]).forEach(prime);
}

export function playUiSound(name: UiSound) {
  prime(name);
  const audio = new Audio(sources[name]);
  audio.volume = 0.7;
  void audio.play().catch(() => {});
}
