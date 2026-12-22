import { sampleSCurveWaypointCm } from "../Core/RepairWorkflow";

/**
 * Animates luminous emerald directional chevrons along the real-scale
 * S-curve chain routing path through the upper and lower derailleur jockey wheels.
 */
@component
export class ChainPathPulse extends BaseScriptComponent {
  @input
  @allowUndefined
  @hint("Chevron marker objects spaced along the S-curve")
  markers: SceneObject[];

  @input
  @hint("Cycle speed along the S-curve in loops per second")
  cyclesPerSecond: number = 0.55;

  onAwake(): void {
    this.createEvent("UpdateEvent").bind(() => {
      this.onUpdate();
    });
  }

  private onUpdate(): void {
    if (!this.markers || this.markers.length === 0) {
      return;
    }
    const basePhase = (getTime() * this.cyclesPerSecond) % 1;
    const count = this.markers.length;

    for (let i = 0; i < count; i++) {
      const marker = this.markers[i];
      if (!marker) continue;
      const t = (basePhase + i / count) % 1;
      const pos = sampleSCurveWaypointCm(t);
      marker.getTransform().setLocalPosition(new vec3(pos.x, pos.y, pos.z));
    }
  }
}
