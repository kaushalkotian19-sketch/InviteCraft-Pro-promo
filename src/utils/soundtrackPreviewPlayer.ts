import { SOUNDTRACKS, VideoMusicTrackMeta } from '../data/videoInvites';
import { VideoMusicTrackId } from '../types';
import { mp3AudioCoordinator } from './mp3AudioCoordinator';
import {
  FallbackAudioHandle,
  startWeddingTanpuraFallback,
} from './weddingAudioFallback';

type Listener = (playingId: VideoMusicTrackId | null) => void;

const SAMPLE_OWNER_ID = 'soundtrack-selector-shared-sample';

class SharedSoundtrackPreviewController {
  private audio: HTMLAudioElement | null = null;
  private fallback: FallbackAudioHandle | null = null;
  private currentTrackId: VideoMusicTrackId | null = null;
  private listeners = new Set<Listener>();

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio();
      el.preload = 'none';
      el.loop = true;
      el.addEventListener('error', () => {
        const targetId = this.currentTrackId;
        if (targetId && !this.fallback) {
          const idx = Math.max(
            0,
            SOUNDTRACKS.findIndex((t) => t.id === targetId)
          );
          this.fallback = startWeddingTanpuraFallback(idx);
          this.emit();
        }
      });
      el.addEventListener('ended', () => {
        if (!el.loop) {
          this.stop();
        }
      });
      this.audio = el;
    }
    return this.audio;
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.currentTrackId));
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.currentTrackId);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getPlayingTrackId(): VideoMusicTrackId | null {
    return this.currentTrackId;
  }

  stop(): void {
    this.currentTrackId = null;
    if (this.fallback) {
      this.fallback.stop();
      this.fallback = null;
    }
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    mp3AudioCoordinator.release(SAMPLE_OWNER_ID);
    this.emit();
  }

  async toggle(track: VideoMusicTrackMeta): Promise<void> {
    if (this.currentTrackId === track.id) {
      this.stop();
      return;
    }

    const el = this.ensureAudio();
    if (!el) return;

    // Stop previous sample or fallback cleanly before switching
    if (this.fallback) {
      this.fallback.stop();
      this.fallback = null;
    }
    el.pause();
    el.currentTime = 0;

    this.currentTrackId = track.id;
    mp3AudioCoordinator.claim(SAMPLE_OWNER_ID, () => {
      this.currentTrackId = null;
      if (this.fallback) {
        this.fallback.stop();
        this.fallback = null;
      }
      if (this.audio) {
        this.audio.pause();
        this.audio.currentTime = 0;
      }
      this.emit();
    });

    el.src = track.src;
    el.muted = false;
    el.volume = 1;
    this.emit();

    try {
      await el.play();
      if (this.currentTrackId !== track.id) {
        el.pause();
      }
    } catch (err) {
      const errName = (err as { name?: string })?.name;
      if (errName === 'AbortError' || this.currentTrackId !== track.id) {
        return;
      }
      const idx = Math.max(
        0,
        SOUNDTRACKS.findIndex((t) => t.id === track.id)
      );
      if (errName !== 'NotAllowedError') {
        this.fallback = startWeddingTanpuraFallback(idx);
      } else {
        this.stop();
      }
    }
  }
}

export const sharedSoundtrackPreview = new SharedSoundtrackPreviewController();
