import { useEffect, useRef } from "react";

const REACH = 0.07; // радиус действия курсора, доля ширины экрана
const LEAN = 45; // на сколько градусов лампочка отклоняется от курсора
const KICK = 9; // насколько сильно её толкает быстрое движение
const SPRING = 70;
const DAMPING = 3.2;
const MAX = 65;

interface Point {
  /** Доли ширины экрана и высоты гирлянды */
  x: number;
  y: number;
}

/** Лампочки качаются, как маятники: отклоняются от курсора и плавно возвращаются. */
export function useSwing(points: Point[]) {
  const container = useRef<HTMLElement>(null);
  const latest = useRef(points);
  useEffect(() => {
    latest.current = points;
  });

  useEffect(() => {
    const header = container.current!;
    let bulbs: { angle: number; speed: number }[] = [];
    let mouse: { x: number; y: number } | null = null;
    let frame = 0;
    let before = 0;

    const nearness = (p: Point) => {
      if (!mouse) return 0;
      const reach = REACH * window.innerWidth;
      const dx = p.x * window.innerWidth - mouse.x;
      const dy = p.y * header.clientHeight - mouse.y;
      return Math.max(0, 1 - Math.hypot(dx, dy) / reach);
    };

    const step = (now: number) => {
      const dt = Math.min((now - before) / 1000, 0.032);
      before = now;
      const nodes = header.querySelectorAll<HTMLElement>(".bulb");
      let moving = false;
      latest.current.forEach((p, i) => {
        const bulb = (bulbs[i] ??= { angle: 0, speed: 0 });
        const near = nearness(p);
        const side = mouse && p.x * window.innerWidth < mouse.x ? -1 : 1;
        const target = side * near * LEAN;
        bulb.speed += ((target - bulb.angle) * SPRING - bulb.speed * DAMPING) * dt;
        bulb.angle = Math.max(-MAX, Math.min(MAX, bulb.angle + bulb.speed * dt));
        if (Math.abs(bulb.speed) > 0.5 || Math.abs(target - bulb.angle) > 0.2) moving = true;
        // вправо = против часовой стрелки, потому что лампочка подвешена сверху
        if (nodes[i]) nodes[i].style.transform = `rotate(${(-bulb.angle).toFixed(2)}deg)`;
      });
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const dx = mouse ? e.clientX - mouse.x : 0;
      const wasNear = mouse !== null && mouse.y < header.clientHeight * 2;
      mouse = { x: e.clientX, y: e.clientY };
      if (!wasNear && e.clientY >= header.clientHeight * 2) return;
      latest.current.forEach((p, i) => {
        const bulb = (bulbs[i] ??= { angle: 0, speed: 0 });
        bulb.speed += nearness(p) * Math.max(-40, Math.min(40, dx)) * KICK;
      });
      wake();
    };
    const onLeave = () => {
      mouse = null;
      wake();
    };

    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return container;
}
