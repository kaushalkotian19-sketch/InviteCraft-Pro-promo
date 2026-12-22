/**
 * Lightweight coordinator for real HTML5 <audio> MP3 elements across video cards,
 * the 6-step personalisation wizard, and Clean Fullscreen Export mode.
 * Ensures only one MP3 soundtrack plays at a time across the entire storefront.
 */

type StopCallback = () => void;

class Mp3AudioCoordinator {
  private activeOwnerId: string | null = null;
  private activeStopCb: StopCallback | null = null;

  claim(ownerId: string, onForceStop: StopCallback) {
    if (this.activeOwnerId && this.activeOwnerId !== ownerId) {
      try {
        this.activeStopCb?.();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.activeOwnerId = ownerId;
    this.activeStopCb = onForceStop;
  }

  release(ownerId: string) {
    if (this.activeOwnerId === ownerId) {
      this.activeOwnerId = null;
      this.activeStopCb = null;
    }
  }

  stopAll() {
    if (this.activeStopCb) {
      try {
        this.activeStopCb();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.activeOwnerId = null;
    this.activeStopCb = null;
  }
}

export const mp3AudioCoordinator = new Mp3AudioCoordinator();
