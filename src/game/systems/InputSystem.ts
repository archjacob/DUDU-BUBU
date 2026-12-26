export class InputSystem {
  private held = new Set<string>();
  private justPressed = new Set<string>();
  private touchLeft = false;
  private touchRight = false;
  private touchAxis: number | null = null;
  private touchRunHeld = false;
  private touchJumpHeld = false;
  private touchJumpQueued = false;
  private touchInteractQueued = false;
  private touchRestartQueued = false;

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }
    if (!this.held.has(code)) {
      this.justPressed.add(code);
    }
    this.held.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.held.delete(e.code);
  };

  private onBlur = (): void => {
    this.clearAll();
  };

  private onVisibility = (): void => {
    if (document.hidden) {
      this.clearAll();
    }
  };

  attach(): void {
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  detach(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.clearAll();
  }

  clearAll(): void {
    this.held.clear();
    this.justPressed.clear();
    this.touchLeft = false;
    this.touchRight = false;
    this.touchAxis = null;
    this.touchRunHeld = false;
    this.touchJumpHeld = false;
    this.touchJumpQueued = false;
    this.touchInteractQueued = false;
    this.touchRestartQueued = false;
  }

  clearTouch(): void {
    this.touchLeft = false;
    this.touchRight = false;
    this.touchAxis = null;
    this.touchRunHeld = false;
    this.touchJumpHeld = false;
    this.touchJumpQueued = false;
    this.touchInteractQueued = false;
    this.touchRestartQueued = false;
  }

  setTouchMove(dir: 'left' | 'right', active: boolean): void {
    if (dir === 'left') this.touchLeft = active;
    else this.touchRight = active;
  }

  setTouchAxis(axis: number | null): void {
    if (axis === null || !Number.isFinite(axis)) {
      this.touchAxis = null;
      return;
    }
    this.touchAxis = Math.max(-1, Math.min(1, axis));
  }

  setTouchRun(active: boolean): void {
    this.touchRunHeld = active;
  }

  setTouchJump(active: boolean): void {
    if (active && !this.touchJumpHeld) {
      this.touchJumpQueued = true;
    }
    this.touchJumpHeld = active;
  }

  triggerTouchInteract(): void {
    this.touchInteractQueued = true;
  }

  triggerTouchRestart(): void {
    this.touchRestartQueued = true;
  }

  get moveAxis(): number {
    const keyLeft = this.held.has('ArrowLeft') || this.held.has('KeyA');
    const keyRight = this.held.has('ArrowRight') || this.held.has('KeyD');
    if (keyLeft && !keyRight) return -1;
    if (keyRight && !keyLeft) return 1;
    if (this.touchAxis !== null && Math.abs(this.touchAxis) > 0.001) {
      return this.touchAxis;
    }
    if (this.touchLeft && !this.touchRight) return -1;
    if (this.touchRight && !this.touchLeft) return 1;
    return 0;
  }

  get runHeld(): boolean {
    return this.held.has('ShiftLeft') || this.held.has('ShiftRight') || this.touchRunHeld;
  }

  get jumpHeld(): boolean {
    return (
      this.held.has('Space') ||
      this.held.has('ArrowUp') ||
      this.held.has('KeyW') ||
      this.touchJumpHeld
    );
  }

  consumeJumpPressed(): boolean {
    const hit =
      this.justPressed.has('Space') ||
      this.justPressed.has('ArrowUp') ||
      this.justPressed.has('KeyW') ||
      this.touchJumpQueued;
    this.justPressed.delete('Space');
    this.justPressed.delete('ArrowUp');
    this.justPressed.delete('KeyW');
    this.touchJumpQueued = false;
    return hit;
  }

  consumeInteractPressed(): boolean {
    const hit = this.justPressed.has('KeyE') || this.touchInteractQueued;
    this.justPressed.delete('KeyE');
    this.touchInteractQueued = false;
    return hit;
  }

  consumePausePressed(): boolean {
    const hit = this.justPressed.has('Escape') || this.justPressed.has('KeyP');
    this.justPressed.delete('Escape');
    this.justPressed.delete('KeyP');
    return hit;
  }

  consumeRestartPressed(): boolean {
    const hit = this.justPressed.has('KeyR') || this.touchRestartQueued;
    this.justPressed.delete('KeyR');
    this.touchRestartQueued = false;
    return hit;
  }

  consumeMutePressed(): boolean {
    const hit = this.justPressed.has('KeyM');
    this.justPressed.delete('KeyM');
    return hit;
  }

  consumeFullscreenPressed(): boolean {
    const hit = this.justPressed.has('KeyF');
    this.justPressed.delete('KeyF');
    return hit;
  }

  consumeConfirmPressed(): boolean {
    const hit = this.justPressed.has('Enter') || this.justPressed.has('Space');
    this.justPressed.delete('Enter');
    this.justPressed.delete('Space');
    return hit;
  }

  endFrame(): void {
    this.justPressed.clear();
  }
}
