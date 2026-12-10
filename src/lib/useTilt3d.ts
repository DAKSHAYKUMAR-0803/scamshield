import { useState } from "react";

export function useTilt3d() {
  const [transform, setTransform] = useState("rotateX(0deg) rotateY(0deg)");

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onMouseMove(e: React.MouseEvent<HTMLElement>) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTransform(`rotateX(${(-y * 2.5).toFixed(2)}deg) rotateY(${(x * 2.5).toFixed(2)}deg)`);
  }

  function onMouseLeave() {
    setTransform("rotateX(0deg) rotateY(0deg)");
  }

  return {
    style: reducedMotion ? undefined : { transform },
    onMouseMove,
    onMouseLeave,
  };
}
