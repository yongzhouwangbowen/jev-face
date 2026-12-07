declare module "@met4citizen/talkinghead" {
  export interface TalkingHeadMorphState {
    limit: ((value: number) => number) | null;
    realtime: number | null;
    needsUpdate: boolean;
  }

  export class TalkingHead {
    constructor(node: HTMLElement, options?: Record<string, unknown>);
    animQueue: unknown[];
    mtAvatar: Record<string, TalkingHeadMorphState>;
    poseTemplates: Record<string, unknown>;
    showAvatar(options: Record<string, unknown>, onProgress?: (event: ProgressEvent) => void): Promise<void>;
    getMorphTargetNames(): string[];
    setPoseFromTemplate(template: unknown, transitionMs?: number): void;
    setView(view: "full" | "mid" | "upper" | "head", options?: Record<string, unknown>): void;
    setFixedValue(name: string, value: number | null, transitionMs?: number | null): void;
    start(): void;
    stop(): void;
    dispose(): void;
  }
}
