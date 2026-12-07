import React from "react";
import { RotateCcw, Smartphone } from "lucide-react";
import { ReticleLogoSVG } from "./TacticalIcons";

interface OrientationGuardProps {
  visible: boolean;
}

export const OrientationGuard: React.FC<OrientationGuardProps> = ({
  visible,
}) => {
  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Landscape mode required"
      className="touch-game-surface fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950/95 bg-tactical-grid px-6 text-center backdrop-blur-md"
    >
      <div className="w-full max-w-sm rounded-xl border border-slate-700/80 bg-slate-900/95 p-6 shadow-2xl">
        {/* Top brand badge */}
        <div className="mb-5 flex items-center justify-center gap-2.5 border-b border-slate-800 pb-3.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-950">
            <ReticleLogoSVG className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-wider text-white">
            BALA <span className="text-amber-500">PERDIDA</span>
          </span>
        </div>

        {/* Animated rotating device icon */}
        <div className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-xl border border-amber-500/35 bg-slate-950/90 shadow-amber">
          <div className="animate-phone-rotate relative flex items-center justify-center text-amber-400">
            <Smartphone className="h-12 w-12 stroke-[1.75]" />
            <span className="absolute h-2 w-2 rounded-full bg-amber-400" />
          </div>
          <RotateCcw className="absolute bottom-2 right-2 h-4 w-4 text-slate-500" />
        </div>

        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
          TACTICAL DISPLAY ALERT
        </div>

        <h2 className="mt-2 font-display text-xl font-bold uppercase tracking-wider text-white">
          LANDSCAPE MODE REQUIRED
        </h2>

        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Gira tu dispositivo a formato{" "}
          <span className="font-semibold text-amber-400">horizontal</span> para
          activar los controles táctiles Twin-Stick y el campo de visión
          completo de la arena.
        </p>
      </div>
    </div>
  );
};
