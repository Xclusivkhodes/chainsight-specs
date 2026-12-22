import {
  evaluateGazeAttention,
  SPECS_COMFORT_CONSTANTS,
} from "../Core/RepairWorkflow";

/**
 * Monitors the wearer's gaze angle relative to the active bicycle part.
 * If the wearer looks >25 degrees away (e.g. reaching for a tire lever),
 * reveals a single luminous directional edge chevron and plays a cooldown-gated chime.
 */
@component
export class GazeAttentionCue extends BaseScriptComponent {
  @input
  @allowUndefined
  @hint("Main SPECS camera SceneObject")
  cameraObject: SceneObject;

  @input
  @allowUndefined
  @hint("Directional edge chevron pointing left")
  leftChevron: SceneObject;

  @input
  @allowUndefined
  @hint("Directional edge chevron pointing right")
  rightChevron: SceneObject;

  @input
  @allowUndefined
  @hint("Directional edge chevron pointing up")
  upChevron: SceneObject;

  @input
  @allowUndefined
  @hint("Directional edge chevron pointing down")
  downChevron: SceneObject;

  @input
  @allowUndefined
  @hint("Soft spatial attention chime audio component")
  chimeAudio: AudioComponent;

  private activeTarget: SceneObject | null = null;
  private lastChimeSec = -SPECS_COMFORT_CONSTANTS.chimeCooldownSec;

  onAwake(): void {
    this.createEvent("UpdateEvent").bind(() => {
      this.onUpdate();
    });
  }

  public setActiveTarget(target: SceneObject | null): void {
    this.activeTarget = target;
    if (!target) {
      this.hideAllChevrons();
    }
  }

  private onUpdate(): void {
    if (!this.cameraObject || !this.activeTarget) {
      this.hideAllChevrons();
      return;
    }

    const camTransform = this.cameraObject.getTransform();
    const camPos = camTransform.getWorldPosition();
    const camFwd = camTransform.back; // Lens Studio camera looks down -Z (back = forward view vector)
    const camRight = camTransform.right;
    const camUp = camTransform.up;
    const targetPos = this.activeTarget.getTransform().getWorldPosition();
    const nowSec = getTime();

    const result = evaluateGazeAttention({
      cameraPos: { x: camPos.x, y: camPos.y, z: camPos.z },
      cameraForward: { x: camFwd.x, y: camFwd.y, z: camFwd.z },
      cameraRight: { x: camRight.x, y: camRight.y, z: camRight.z },
      cameraUp: { x: camUp.x, y: camUp.y, z: camUp.z },
      targetPos: { x: targetPos.x, y: targetPos.y, z: targetPos.z },
      nowSec,
      lastChimeSec: this.lastChimeSec,
    });

    if (this.leftChevron) this.leftChevron.enabled = result.direction === "left";
    if (this.rightChevron) this.rightChevron.enabled = result.direction === "right";
    if (this.upChevron) this.upChevron.enabled = result.direction === "up";
    if (this.downChevron) this.downChevron.enabled = result.direction === "down";

    if (result.shouldChime) {
      this.lastChimeSec = nowSec;
      if (this.chimeAudio) {
        this.chimeAudio.play(1);
      }
    }
  }

  private hideAllChevrons(): void {
    if (this.leftChevron) this.leftChevron.enabled = false;
    if (this.rightChevron) this.rightChevron.enabled = false;
    if (this.upChevron) this.upChevron.enabled = false;
    if (this.downChevron) this.downChevron.enabled = false;
  }
}
