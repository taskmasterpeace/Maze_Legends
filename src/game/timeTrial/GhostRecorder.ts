/**
 * Ghost Recorder
 *
 * Records and plays back ghost trails for time trial comparison.
 * Lightweight format optimized for storage.
 */

import { Position } from '../types';

/**
 * Ghost frame data (position at specific time)
 */
export interface GhostFrame {
  timestamp: number; // milliseconds from start
  x: number; // Grid position X
  y: number; // Grid position Y
}

/**
 * Complete ghost recording
 */
export interface GhostRecording {
  size: number; // Maze size
  totalTime: number; // Total completion time in milliseconds
  frames: GhostFrame[]; // Position samples
  seed?: number; // Optional maze seed
  recordedAt: number; // Timestamp when recorded
}

/**
 * Ghost playback state
 */
export interface GhostPlaybackState {
  currentFrame: number;
  position: Position;
  elapsedTime: number;
  completed: boolean;
}

/**
 * Ghost Recorder Class
 */
export class GhostRecorder {
  private recording: boolean = false;
  private frames: GhostFrame[] = [];
  private startTime: number = 0;
  private size: number = 0;
  private seed?: number;

  // Sampling rate (record every N milliseconds)
  private readonly SAMPLE_RATE = 50; // 20 FPS
  private lastSampleTime: number = 0;

  /**
   * Start recording
   */
  startRecording(mazeSize: number, mazeSeed?: number): void {
    this.recording = true;
    this.frames = [];
    this.startTime = Date.now();
    this.lastSampleTime = 0;
    this.size = mazeSize;
    this.seed = mazeSeed;
  }

  /**
   * Record a position frame
   */
  recordFrame(position: Position, currentTime: number): void {
    if (!this.recording) return;

    const timestamp = currentTime - this.startTime;

    // Sample at fixed rate to keep recording size reasonable
    if (timestamp - this.lastSampleTime >= this.SAMPLE_RATE) {
      this.frames.push({
        timestamp,
        x: position.x,
        y: position.y
      });

      this.lastSampleTime = timestamp;
    }
  }

  /**
   * Stop recording and return the complete recording
   */
  stopRecording(finalTime: number): GhostRecording {
    if (!this.recording) {
      throw new Error('Not currently recording');
    }

    this.recording = false;

    const recording: GhostRecording = {
      size: this.size,
      totalTime: finalTime,
      frames: [...this.frames],
      seed: this.seed,
      recordedAt: Date.now()
    };

    // Clear recording data
    this.frames = [];
    this.startTime = 0;

    return recording;
  }

  /**
   * Cancel current recording
   */
  cancelRecording(): void {
    this.recording = false;
    this.frames = [];
    this.startTime = 0;
  }

  /**
   * Check if currently recording
   */
  isRecording(): boolean {
    return this.recording;
  }

  /**
   * Get current frame count
   */
  getFrameCount(): number {
    return this.frames.length;
  }

  /**
   * Estimate recording size in bytes
   */
  getEstimatedSize(): number {
    // Each frame: ~40 bytes (timestamp + x + y + overhead)
    return this.frames.length * 40;
  }
}

/**
 * Ghost Player Class
 */
export class GhostPlayer {
  private recording: GhostRecording | null = null;
  private playbackState: GhostPlaybackState | null = null;

  /**
   * Load a ghost recording for playback
   */
  loadGhost(recording: GhostRecording): void {
    this.recording = recording;
    this.playbackState = {
      currentFrame: 0,
      position: recording.frames[0] ? { x: recording.frames[0].x, y: recording.frames[0].y } : { x: 0, y: 0 },
      elapsedTime: 0,
      completed: false
    };
  }

  /**
   * Update ghost position based on elapsed time
   */
  update(elapsedTime: number): Position | null {
    if (!this.recording || !this.playbackState || this.playbackState.completed) {
      return null;
    }

    this.playbackState.elapsedTime = elapsedTime;

    // Find current frame based on time
    let targetFrame = this.playbackState.currentFrame;

    // Fast-forward to current time
    while (
      targetFrame < this.recording.frames.length &&
      this.recording.frames[targetFrame].timestamp <= elapsedTime
    ) {
      targetFrame++;
    }

    // Check if ghost finished
    if (targetFrame >= this.recording.frames.length) {
      this.playbackState.completed = true;
      // Return last position
      const lastFrame = this.recording.frames[this.recording.frames.length - 1];
      return { x: lastFrame.x, y: lastFrame.y };
    }

    // Update current frame
    this.playbackState.currentFrame = targetFrame;

    // Interpolate between frames for smooth movement
    if (targetFrame > 0) {
      const prevFrame = this.recording.frames[targetFrame - 1];
      const nextFrame = this.recording.frames[targetFrame];

      const frameDuration = nextFrame.timestamp - prevFrame.timestamp;
      const frameProgress = (elapsedTime - prevFrame.timestamp) / frameDuration;

      // Linear interpolation
      const x = prevFrame.x + (nextFrame.x - prevFrame.x) * frameProgress;
      const y = prevFrame.y + (nextFrame.y - prevFrame.y) * frameProgress;

      this.playbackState.position = { x, y };
    } else {
      // Use first frame
      const frame = this.recording.frames[0];
      this.playbackState.position = { x: frame.x, y: frame.y };
    }

    return this.playbackState.position;
  }

  /**
   * Get current ghost position
   */
  getPosition(): Position | null {
    return this.playbackState?.position || null;
  }

  /**
   * Check if ghost has finished
   */
  isCompleted(): boolean {
    return this.playbackState?.completed || false;
  }

  /**
   * Get playback progress (0-1)
   */
  getProgress(): number {
    if (!this.recording || !this.playbackState) return 0;

    if (this.playbackState.completed) return 1;

    return Math.min(1, this.playbackState.elapsedTime / this.recording.totalTime);
  }

  /**
   * Reset playback to beginning
   */
  reset(): void {
    if (!this.recording) return;

    this.playbackState = {
      currentFrame: 0,
      position: this.recording.frames[0] ? { x: this.recording.frames[0].x, y: this.recording.frames[0].y } : { x: 0, y: 0 },
      elapsedTime: 0,
      completed: false
    };
  }

  /**
   * Stop playback
   */
  stop(): void {
    this.recording = null;
    this.playbackState = null;
  }

  /**
   * Get time difference at current position
   */
  getTimeDifference(playerTime: number): number | null {
    if (!this.playbackState) return null;

    // Positive = player is ahead, negative = player is behind
    return playerTime - this.playbackState.elapsedTime;
  }
}

/**
 * Compress ghost recording to reduce storage size
 */
export function compressGhostRecording(recording: GhostRecording): GhostRecording {
  if (recording.frames.length <= 20) {
    // Already small enough
    return recording;
  }

  // Remove redundant frames (same position as previous)
  const compressedFrames: GhostFrame[] = [recording.frames[0]];

  for (let i = 1; i < recording.frames.length; i++) {
    const current = recording.frames[i];
    const previous = recording.frames[i - 1];

    // Only keep frame if position changed
    if (current.x !== previous.x || current.y !== previous.y) {
      compressedFrames.push(current);
    }
  }

  // Always keep last frame
  const lastFrame = recording.frames[recording.frames.length - 1];
  if (compressedFrames[compressedFrames.length - 1] !== lastFrame) {
    compressedFrames.push(lastFrame);
  }

  return {
    ...recording,
    frames: compressedFrames
  };
}

/**
 * Calculate ghost recording size in KB
 */
export function getGhostRecordingSize(recording: GhostRecording): number {
  const jsonString = JSON.stringify(recording);
  return Math.round(jsonString.length / 1024 * 100) / 100; // KB with 2 decimals
}

/**
 * Validate ghost recording
 */
export function isValidGhostRecording(recording: any): recording is GhostRecording {
  return (
    recording &&
    typeof recording.size === 'number' &&
    typeof recording.totalTime === 'number' &&
    Array.isArray(recording.frames) &&
    recording.frames.every((frame: any) =>
      typeof frame.timestamp === 'number' &&
      typeof frame.x === 'number' &&
      typeof frame.y === 'number'
    )
  );
}
