const LEFT_KEYS = new Set(['ArrowLeft', 'a', 'A']);
const RIGHT_KEYS = new Set(['ArrowRight', 'd', 'D']);
const PAUSE_KEYS = new Set(['p', 'P', 'Escape']);

/**
 * Normalises keyboard + pointer (mouse, touch, pen) into a tiny input model.
 * Listeners are bound to the canvas, so keys only steer when the game has focus
 * and arrow keys never hijack page scrolling elsewhere.
 */
export class InputController {
  private left = false;
  private right = false;
  /** Pointer x in CSS pixels relative to the canvas; null when keyboard steering. */
  pointerX: number | null = null;

  constructor(
    private readonly el: HTMLElement,
    private readonly onPause: () => void,
  ) {
    el.addEventListener('keydown', this.onKeyDown);
    el.addEventListener('keyup', this.onKeyUp);
    el.addEventListener('pointermove', this.onPointer);
    el.addEventListener('pointerdown', this.onPointer);
    el.addEventListener('blur', this.clearKeys);
  }

  /** -1 (left) … 1 (right) */
  get axis(): number {
    return (this.right ? 1 : 0) - (this.left ? 1 : 0);
  }

  reset() {
    this.clearKeys();
    this.pointerX = null;
  }

  destroy() {
    this.el.removeEventListener('keydown', this.onKeyDown);
    this.el.removeEventListener('keyup', this.onKeyUp);
    this.el.removeEventListener('pointermove', this.onPointer);
    this.el.removeEventListener('pointerdown', this.onPointer);
    this.el.removeEventListener('blur', this.clearKeys);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (LEFT_KEYS.has(e.key)) this.left = true;
    else if (RIGHT_KEYS.has(e.key)) this.right = true;
    else if (PAUSE_KEYS.has(e.key)) this.onPause();
    else return;
    this.pointerX = null; // keyboard takes over from the pointer
    e.preventDefault();
  };

  private onKeyUp = (e: KeyboardEvent) => {
    if (LEFT_KEYS.has(e.key)) this.left = false;
    if (RIGHT_KEYS.has(e.key)) this.right = false;
  };

  private onPointer = (e: PointerEvent) => {
    const rect = this.el.getBoundingClientRect();
    this.pointerX = e.clientX - rect.left;
  };

  private clearKeys = () => {
    this.left = false;
    this.right = false;
  };
}
