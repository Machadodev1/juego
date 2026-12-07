import React, { useState } from "react";
import { Check, Copy, LogOut, Play } from "lucide-react";
import type { AbilityType, PlayerState } from "@shared/types";
import {
  ABILITY_META,
  ABILITY_ORDER,
  TACTICAL_COLORS,
} from "../constants";
import {
  AbilityVectorIcon,
  OperatorTopDownSVG,
  ReticleLogoSVG,
} from "./TacticalIcons";

interface LobbyScreenProps {
  roomCode: string;
  sessionId: string;
  players: Record<string, PlayerState>;
  onToggleReady: () => void;
  onStartGame: () => void;
  onUpdateColor: (color: string) => void;
  onUpdateAbility: (ability: AbilityType) => void;
  onLeaveRoom: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  roomCode,
  sessionId,
  players,
  onToggleReady,
  onStartGame,
  onUpdateColor,
  onUpdateAbility,
  onLeaveRoom,
}) => {
  const [copied, setCopied] = useState(false);

  const playerList = Object.values(players);
  const localPlayer = players[sessionId];
  const canStart = playerList.length >= 2;

  const handleCopyInvite = async () => {
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy invite link:", inviteUrl);
    }
  };

  return (
    <div
      className="relative z-10 h-[100dvh] w-full overflow-y-auto overscroll-y-contain bg-slate-950/85 bg-tactical-grid pb-10 pt-2.5 backdrop-blur-md touch-pan-y sm:py-4 lg:py-6"
      style={{
        WebkitOverflowScrolling: "touch",
        paddingLeft: "max(0.75rem, env(safe-area-inset-left, 0px))",
        paddingRight: "max(0.75rem, env(safe-area-inset-right, 0px))",
      }}
    >
      <div className="mx-auto flex min-h-full w-full max-w-3xl items-center">
        <div className="w-full rounded-lg border border-slate-700/80 bg-slate-900/95 p-3 shadow-2xl sm:p-4 lg:p-6">
        {/* Encabezado Táctico */}
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 lg:mb-5 lg:gap-3 lg:pb-4">
          <div className="flex items-center gap-2.5 lg:gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-950 lg:h-10 lg:w-10">
              <ReticleLogoSVG className="h-5 w-5 lg:h-6 lg:w-6" />
            </div>
            <div>
              <div className="font-display text-[10px] font-semibold uppercase tracking-widest text-slate-400 lg:text-xs">
                // SQUAD STAGING AREA ({playerList.length}/4)
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <span className="rounded border border-amber-500/40 bg-slate-950 px-2 py-0.5 font-display text-sm font-bold uppercase tracking-widest text-amber-400 lg:px-2.5 lg:text-base">
                  ROOM CODE: {roomCode || "----"}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyInvite()}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider transition lg:min-h-[44px] lg:px-4 ${
              copied
                ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-400"
                : "border-slate-700 bg-slate-800 text-slate-200 hover:border-amber-500/60 hover:text-amber-400"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span>COPIED!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>COPY LINK</span>
              </>
            )}
          </button>
        </header>

        {/* Grid de Jugadores 2x2 (4 cupos fijos) */}
        <div className="mb-3 grid grid-cols-2 gap-2 sm:gap-3 lg:mb-5 lg:gap-3.5">
          {Array.from({ length: 4 }).map((_, slotIdx) => {
            const player = playerList[slotIdx];

            if (!player) {
              return (
                <div
                  key={`empty-${slotIdx}`}
                  className="flex min-h-[68px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-950/45 p-2.5 text-center sm:min-h-[84px] lg:min-h-[112px] lg:p-4"
                >
                  <span className="font-display text-[10px] font-semibold uppercase tracking-widest text-slate-500 lg:text-xs">
                    SLOT 0{slotIdx + 1} // OPEN
                  </span>
                  <span className="mt-0.5 font-display text-xs font-bold uppercase tracking-wider text-slate-600 lg:mt-1 lg:text-sm">
                    WAITING FOR PLAYER...
                  </span>
                </div>
              );
            }

            const isMe = player.id === sessionId;
            const abMeta = ABILITY_META[player.ability] || ABILITY_META.dash;

            return (
              <div
                key={player.id}
                className={`flex min-h-[68px] items-center justify-between gap-2 rounded-lg border p-2.5 transition sm:min-h-[84px] sm:p-3 lg:min-h-[112px] lg:gap-3 lg:p-4 ${
                  isMe
                    ? "border-amber-500/60 bg-slate-800/80"
                    : "border-slate-700/80 bg-slate-950/80"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5 lg:gap-3.5">
                  <div className="bg-visor-reticle flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 lg:h-16 lg:w-16">
                    <div className="scale-75 lg:scale-100">
                      <OperatorTopDownSVG
                        color={player.color}
                        size={56}
                        withWeapon={false}
                      />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 lg:gap-2">
                      <span className="truncate font-display text-sm font-bold uppercase tracking-wide text-white lg:text-base">
                        {player.name}
                      </span>
                      {isMe && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-display text-[9px] font-bold uppercase tracking-wider text-amber-400 lg:text-[10px]">
                          YOU
                        </span>
                      )}
                    </div>

                    <div className="mt-1 inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-wider text-slate-300 lg:mt-1.5 lg:gap-1.5 lg:px-2 lg:text-[11px]">
                      <AbilityVectorIcon
                        ability={player.ability}
                        className="h-3 w-3 text-amber-400 lg:h-3.5 lg:w-3.5"
                      />
                      <span>{abMeta.code}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest lg:gap-1.5 lg:px-2.5 lg:py-1 lg:text-xs ${
                      player.ready
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400"
                        : "border-slate-700 bg-slate-800/90 text-slate-400"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full lg:h-2 lg:w-2 ${
                        player.ready ? "bg-emerald-400" : "bg-slate-500"
                      }`}
                    />
                    {player.ready ? "READY" : "WAIT"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Barra Compacta de Ajuste Rápido de Loadout del Operador Local */}
        {localPlayer && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2 lg:mb-5 lg:gap-3 lg:px-4 lg:py-3">
            <div className="flex items-center gap-2">
              <span className="font-display text-[10px] font-semibold uppercase tracking-widest text-slate-400 lg:text-[11px]">
                COLOR:
              </span>
              <div className="flex items-center gap-1.5">
                {TACTICAL_COLORS.map((c) => {
                  const active =
                    localPlayer.color.toUpperCase() === c.hex.toUpperCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => onUpdateColor(c.hex)}
                      title={c.name}
                      className={`h-6 w-6 rounded border transition ${
                        active
                          ? "scale-110 border-amber-400 ring-1 ring-amber-400/60"
                          : "border-slate-700 opacity-75 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mr-1 font-display text-[10px] font-semibold uppercase tracking-widest text-slate-400 lg:text-[11px]">
                MODULE:
              </span>
              {ABILITY_ORDER.map((abId) => {
                const meta = ABILITY_META[abId];
                const active = localPlayer.ability === abId;
                return (
                  <button
                    key={abId}
                    type="button"
                    onClick={() => onUpdateAbility(abId)}
                    title={`${meta.code} (${meta.cooldownLabel})`}
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded border px-2 py-1 font-display text-[11px] font-bold uppercase tracking-wider transition lg:px-2.5 lg:text-xs ${
                      active
                        ? "border-amber-500 bg-amber-500/15 text-amber-400"
                        : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-600"
                    }`}
                  >
                    <AbilityVectorIcon ability={abId} className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{meta.code}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Barra Inferior: LEAVE a la izquierda + READY UP grande en ámbar a la derecha */}
        <footer className="flex flex-row items-center justify-between gap-2.5 lg:gap-3">
          <button
            type="button"
            onClick={onLeaveRoom}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-slate-200 transition hover:border-rose-500/50 hover:bg-rose-950/60 hover:text-rose-200 lg:px-5 lg:py-3.5 lg:text-sm"
          >
            <LogOut className="h-4 w-4" />
            LEAVE
          </button>

          <div className="flex flex-1 items-center justify-end gap-2 lg:gap-3">
            {canStart && (
              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-slate-200 transition hover:border-amber-500 hover:text-amber-400 lg:gap-2 lg:px-4 lg:py-3.5"
                title="Forzar inicio inmediato con los jugadores presentes"
              >
                <Play className="h-3.5 w-3.5" />
                FORCE DEPLOY
              </button>
            )}

            <button
              type="button"
              onClick={onToggleReady}
              className={`min-h-[44px] min-w-[160px] flex-1 rounded-lg border-b-4 px-5 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-slate-950 transition-all active:translate-y-0.5 active:border-b-0 sm:min-w-[200px] sm:flex-initial lg:px-6 lg:py-3.5 lg:text-base ${
                localPlayer?.ready
                  ? "border-emerald-700 bg-emerald-500 hover:bg-emerald-400"
                  : "border-amber-700 bg-amber-500 hover:bg-amber-400"
              }`}
            >
              {localPlayer?.ready ? "✓ READY — WAITING" : "READY UP"}
            </button>
          </div>
        </footer>
        </div>
      </div>
    </div>
  );
};
