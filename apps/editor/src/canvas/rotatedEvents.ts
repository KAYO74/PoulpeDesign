import { screenToFrame, screenVectorToFrame, type Vec } from '@poulpe/core';

/*
 * Vue tournée : le canevas est tourné par CSS, et ses clics arrivent en coordonnées d'écran. Ce module
 * les ramène dans le cadre non tourné, de façon que tout le code du canevas (`clientX - rect.left`)
 * reste juste sans rien savoir de la rotation. Sans rotation, l'événement passe tel quel.
 */

type Frame = { w: number; h: number };

/** Point d'écran vers pixels du canevas (origine en haut à gauche du cadre non tourné). */
export function canvasPoint(
  canvas: HTMLElement,
  frame: Frame,
  deg: number,
  clientX: number,
  clientY: number,
): Vec {
  const r = canvas.getBoundingClientRect();
  if (!deg) return { x: clientX - r.left, y: clientY - r.top };
  const centre = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  return screenToFrame({ x: clientX, y: clientY }, centre, frame, deg);
}

/** Événement de souris, du clavier-souris ou de la molette, vu depuis le cadre non tourné. */
export function unrotateEvent<E extends MouseEvent>(e: E, canvas: HTMLElement, frame: Frame, deg: number): E {
  if (!deg) return e;
  const r = canvas.getBoundingClientRect();
  const local = canvasPoint(canvas, frame, deg, e.clientX, e.clientY);
  const clientX = r.left + local.x;
  const clientY = r.top + local.y;
  const wheel = typeof (e as unknown as WheelEvent).deltaX === 'number' && 'deltaMode' in e;
  const delta = wheel
    ? screenVectorToFrame(
        { x: (e as unknown as WheelEvent).deltaX, y: (e as unknown as WheelEvent).deltaY },
        deg,
      )
    : null;
  const wrap = (ev: MouseEvent): MouseEvent => unrotateEvent(ev, canvas, frame, deg);
  return new Proxy(e, {
    get(target, prop) {
      if (prop === 'clientX') return clientX;
      if (prop === 'clientY') return clientY;
      if (prop === 'real') return target;
      if (delta && prop === 'deltaX') return delta.x;
      if (delta && prop === 'deltaY') return delta.y;
      if (prop === 'getCoalescedEvents') {
        return () => (target as unknown as PointerEvent).getCoalescedEvents().map((ev) => wrap(ev));
      }
      const v = Reflect.get(target, prop, target);
      return typeof v === 'function' ? v.bind(target) : v;
    },
  });
}

/** L'événement d'origine, avec les coordonnées d'écran, derrière un événement `unrotateEvent`. */
export function realEvent<E extends MouseEvent>(e: E): E {
  return ((e as unknown as { real?: E }).real ?? e) as E;
}
