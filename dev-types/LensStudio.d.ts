// Ambient TypeScript declarations for static type-checking Lens Studio 5.x + SIK scripts outside Lens Studio.
// Kept in dev-types/ (outside Assets/) so Lens Studio never loads duplicate globals.

declare function component(target: Function): void;
declare function input(target: Object, propertyKey: string | symbol): void;
declare function allowUndefined(target: Object, propertyKey: string | symbol): void;
declare function hint(description: string): PropertyDecorator;
declare function getTime(): number;
declare function print(message: unknown): void;

declare class vec3 {
  x: number;
  y: number;
  z: number;
  constructor(x: number, y: number, z: number);
}

declare class Transform {
  readonly back: vec3;
  readonly forward: vec3;
  readonly right: vec3;
  readonly up: vec3;
  getWorldPosition(): vec3;
  setWorldPosition(pos: vec3): void;
  setLocalPosition(pos: vec3): void;
}

declare class SceneObject {
  name: string;
  enabled: boolean;
  getTransform(): Transform;
  destroy(): void;
}

declare class Text {
  text: string;
}

declare class AudioComponent {
  play(loops: number): void;
  stop(fadeOut: boolean): void;
}

declare class SceneEvent {
  bind(callback: () => void): void;
}

declare class BaseScriptComponent {
  createEvent(eventName: "OnStartEvent" | "UpdateEvent" | "DelayedCallbackEvent"): SceneEvent;
}

declare module "SpectaclesInteractionKit.lspkg/Core/Interactor/InteractorEvent" {
  export interface InteractorEvent {
    interactor?: unknown;
  }
}

declare module "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable" {
  import { InteractorEvent } from "SpectaclesInteractionKit.lspkg/Core/Interactor/InteractorEvent";
  export class Interactable {
    onInteractorTriggerStart(callback: (event: InteractorEvent) => void): void;
  }
}
