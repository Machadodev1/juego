import React, { useState } from "react";
import { AlertCircle, Gamepad2 } from "lucide-react";
import type { AbilityType } from "@shared/types";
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

interface HomeScreenProps {
  nickname: string;
  selectedColor: string;
  selectedAbility: AbilityType;
  initialRoomCode: string;
  loading: boolean;
  error: string | null;
  isMobileOrTouch: boolean;
  forceTouchMode: boolean;
  onToggleForceTouch: () => void;
  onNicknameChange: (name: string) => void;
  onColorChange: (color: string) => void;
  onAbilityChange: (ability: AbilityType) => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onStartLocalMode: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  nickname,
  selectedColor,
  selectedAbility,
  initialRoomCode,
  loading,
  error,
  isMobileOrTouch,
  forceTouchMode,
  onToggleForceTouch,
  onNicknameChange,
  onColorChange,
  onAbilityChange,
  onCreateRoom,
  onJoinRoom,
  onStartLocalMode,
}) => {
  const [roomCode, setRoomCode] = useState(initialRoomCode.slice(0, 4));

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCode.trim().toUpperCase();
    if (!cleaned) return;
    onJoinRoom(cleaned);
  };

  const activeColorMeta =
    TACTICAL_COLORS.find(
      (c) => c.hex.toUpperCase() === selectedColor.toUpperCase()
    ) || TACTICAL_COLORS[0];

  const activeAbilityMeta = ABILITY_META[selectedAbility] || ABILITY_META.dash;

  return (
    <div
      className="relative z-10 h-[100dvh] w-full overflow-y-auto overscroll-y-contain bg-slate-950/85 bg-tactical-grid pb-10 pt-2.5 backdrop-blur-md touch-pan-y sm:py-4 lg:py-6"
      style={{
        WebkitOverflowScrolling: "touch",
        paddingLeft: "max(0.75rem, env(safe-area-inset-left, 0px))",
        paddingRight: "max(0.75rem, env(safe-area-inset-right, 0px))",
      }}
    >
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col justify-center">
        {/* Barra Superior */}
        <header className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/80 bg-slate-900/95 px-3 py-2 shadow-xl sm:mb-3.5 sm:px-4 sm:py-2.5 lg:mb-5 lg:px-5 lg:py-3.5">
          <div className="flex items-center gap-2.5 lg:gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-950 lg:h-10 lg:w-10">
              <ReticleLogoSVG className="h-5 w-5 lg:h-6 lg:w-6" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-wider text-white sm:text-xl lg:text-3xl">
                BALA <span className="text-amber-500">PERDIDA</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleForceTouch}
              title="Activar/Desactivar controles táctiles Twin-Stick para pruebas"
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded border px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-widest transition sm:text-xs ${
                forceTouchMode
                  ? "border-amber-500/70 bg-amber-500/20 text-amber-300"
                  : "border-slate-700 bg-slate-950/80 text-slate-400 hover:border-slate-500 hover:text-slate-200"
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              <span>TOUCH {forceTouchMode ? "ON" : "AUTO"}</span>
            </button>

            <span className="hidden items-center gap-2 rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-amber-400 sm:inline-flex lg:px-3 lg:text-xs">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              2D TACTICAL ARENA
            </span>
          </div>
        </header>

        {error && (
          <div className="mb-2.5 flex items-center gap-2.5 rounded-lg border border-red-500/50 bg-red-950/70 px-3 py-2 text-xs font-medium text-red-200 lg:mb-4 lg:px-4 lg:py-3">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Layout de 2 Paneles Tácticos Equilibrados (lado a lado desde mobile landscape) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 lg:gap-5">
          {/* PANEL IZQUIERDO: OPERATOR & LOADOUT */}
          <section className="flex flex-col rounded-lg border border-slate-700/80 bg-slate-900/95 p-3 shadow-2xl sm:col-span-7 lg:p-5">
            <div className="mb-2.5 flex items-center justify-between border-b border-slate-800 pb-2 lg:mb-4 lg:pb-2.5">
              <span className="font-display text-[11px] font-semibold uppercase tracking-widest text-slate-400 lg:text-xs">
                // OPERATOR &amp; LOADOUT
              </span>
              <span className="font-display text-[10px] uppercase tracking-widest text-slate-500 lg:text-[11px]">
                UNIT READY
              </span>
            </div>

            {/* Visor de Operador + Identificador */}
            <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12 lg:mb-4 lg:gap-4">
              <div className="bg-visor-reticle relative flex h-24 items-center justify-center overflow-hidden rounded-lg border border-slate-800 bg-slate-950/90 sm:col-span-5 sm:h-28 lg:h-36">
                <span className="absolute left-2 top-1.5 font-display text-[9px] uppercase tracking-widest text-slate-500 lg:left-2.5 lg:top-2 lg:text-[10px]">
                  TOP-DOWN VISOR
                </span>
                <div className="scale-75 lg:scale-100">
                  <OperatorTopDownSVG color={selectedColor} size={108} withWeapon />
                </div>
                <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between font-display text-[9px] uppercase tracking-wider text-slate-400 lg:bottom-2 lg:left-2.5 lg:right-2.5 lg:text-[10px]">
                  <span>{activeColorMeta.code}</span>
                  <span className="text-amber-400">{activeAbilityMeta.code}</span>
                </div>
              </div>

              <div className="flex flex-col justify-between sm:col-span-7">
                <div>
                  <label className="mb-1 block font-display text-[10px] font-semibold uppercase tracking-widest text-slate-400 lg:mb-1.5 lg:text-xs">
                    OPERATOR IDENTIFIER
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={nickname}
                    onChange={(e) => onNicknameChange(e.target.value)}
                    placeholder="ENTER CALLSIGN"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm font-medium text-white placeholder-slate-500 outline-none transition focus:border-amber-500 lg:px-3.5 lg:py-2.5"
                  />
                </div>

                {/* Selector de Color (6 bloques rectangulares tácticos) */}
                <div className="mt-2 lg:mt-3">
                  <div className="mb-1 flex items-center justify-between lg:mb-1.5">
                    <span className="font-display text-[10px] font-semibold uppercase tracking-widest text-slate-400 lg:text-xs">
                      COLOR SPECIFICATION
                    </span>
                    <span className="text-[10px] font-medium text-slate-400 lg:text-[11px]">
                      {activeColorMeta.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 lg:gap-2">
                    {TACTICAL_COLORS.map((c) => {
                      const active =
                        selectedColor.toUpperCase() === c.hex.toUpperCase();
                      return (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => onColorChange(c.hex)}
                          title={c.name}
                          className={`group relative flex h-8 items-center justify-center rounded border transition lg:h-9 ${
                            active
                              ? "border-amber-400 bg-slate-800 ring-1 ring-amber-400/60"
                              : "border-slate-700 bg-slate-950 hover:border-slate-500"
                          }`}
                        >
                          <span
                            className="mx-1 h-4 w-full rounded-sm border border-slate-950/60 lg:mx-1.5 lg:h-5"
                            style={{ backgroundColor: c.hex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Selector de Habilidad Activa (4 tarjetas en fila) */}
            <div>
              <div className="mb-1.5 flex items-center justify-between lg:mb-2">
                <span className="font-display text-[10px] font-semibold uppercase tracking-widest text-slate-400 lg:text-xs">
                  TACTICAL MODULE
                </span>
                <span className="font-display text-[10px] uppercase tracking-wider text-slate-500 lg:text-[11px]">
                  {isMobileOrTouch ? "TRIGGER: TOUCH BTN" : "TRIGGER: SPACE / RMB"}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 lg:gap-2.5">
                {ABILITY_ORDER.map((abId) => {
                  const meta = ABILITY_META[abId];
                  const active = selectedAbility === abId;
                  return (
                    <button
                      key={abId}
                      type="button"
                      onClick={() => onAbilityChange(abId)}
                      className={`relative flex flex-col justify-between rounded-lg border p-2 text-left transition lg:p-3 ${
                        active
                          ? "border-amber-500 bg-slate-800/90 shadow-amber"
                          : "border-slate-800 bg-slate-950/80 hover:border-slate-600"
                      }`}
                    >
                      <div>
                        <div className="mb-1 flex items-center justify-between lg:mb-2">
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded border lg:h-8 lg:w-8 ${
                              active
                                ? "border-amber-500/50 bg-amber-500/15 text-amber-400"
                                : "border-slate-800 bg-slate-900 text-slate-300"
                            }`}
                          >
                            <AbilityVectorIcon ability={abId} className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                          </span>
                          {active && (
                            <span className="hidden rounded bg-amber-500 px-1.5 py-0.5 font-display text-[9px] font-bold uppercase tracking-wider text-slate-950 lg:inline">
                              ACTIVE
                            </span>
                          )}
                        </div>

                        <div className="font-display text-xs font-bold uppercase tracking-wider text-white lg:text-sm">
                          {meta.code}
                        </div>
                        <div className="font-display text-[10px] font-semibold text-amber-400 lg:text-[11px]">
                          {meta.cooldownLabel}
                        </div>
                      </div>

                      <p className="mt-1 hidden text-[11px] leading-snug text-slate-400 lg:block">
                        {meta.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* PANEL DERECHO: DEPLOYMENT */}
          <section className="flex flex-col justify-between rounded-lg border border-slate-700/80 bg-slate-900/95 p-3 shadow-2xl sm:col-span-5 lg:p-5">
            <div>
              <div className="mb-2.5 flex items-center justify-between border-b border-slate-800 pb-2 lg:mb-4 lg:pb-2.5">
                <span className="font-display text-[11px] font-semibold uppercase tracking-widest text-slate-400 lg:text-xs">
                  // DEPLOYMENT
                </span>
                <span className="font-display text-[10px] uppercase tracking-widest text-emerald-400 lg:text-[11px]">
                  MAX 4 OPERATORS
                </span>
              </div>

              {/* Acción Principal: CREATE ROOM */}
              <div className="mb-2.5 lg:mb-5">
                <p className="mb-2 hidden text-xs text-slate-400 lg:block">
                  Inicia una instancia multijugador privada y comparte el código táctico de 4 caracteres con tu escuadrón.
                </p>
                <button
                  type="button"
                  disabled={loading || !nickname.trim()}
                  onClick={onCreateRoom}
                  className="min-h-[44px] w-full rounded-lg border-b-4 border-amber-700 bg-amber-500 px-4 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-slate-950 transition-all hover:bg-amber-400 active:translate-y-0.5 active:border-b-0 disabled:cursor-not-allowed disabled:opacity-50 lg:px-5 lg:py-4 lg:text-base"
                >
                  {loading ? "CONNECTING..." : "▶ CREATE ROOM"}
                </button>
              </div>

              {/* Escuadrón Privado: JOIN WITH CODE */}
              <div className="mb-2.5 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 lg:mb-5 lg:p-4">
                <label className="mb-1.5 block font-display text-[10px] font-semibold uppercase tracking-widest text-slate-400 lg:mb-2 lg:text-xs">
                  JOIN WITH CODE
                </label>
                <form onSubmit={handleJoinSubmit} className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={roomCode}
                    onChange={(e) =>
                      setRoomCode(
                        e.target.value
                          .replace(/[^a-zA-Z0-9]/g, "")
                          .toUpperCase()
                          .slice(0, 4)
                      )
                    }
                    placeholder="K8P2"
                    className="min-h-[44px] w-full flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-center font-display text-base font-bold uppercase tracking-[0.25em] text-white placeholder-slate-600 outline-none transition focus:border-amber-500 lg:px-3 lg:py-2.5 lg:text-lg lg:tracking-[0.3em]"
                  />
                  <button
                    type="submit"
                    disabled={loading || roomCode.trim().length < 4 || !nickname.trim()}
                    className="min-h-[44px] shrink-0 rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-white transition hover:border-amber-500 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-45 lg:px-5 lg:py-2.5 lg:text-sm"
                  >
                    JOIN →
                  </button>
                </form>
              </div>
            </div>

            {/* Modo Práctica: SOLO PRACTICE // BOTS */}
            <div>
              <div className="mb-1.5 font-display text-[10px] font-semibold uppercase tracking-widest text-slate-400 lg:mb-2 lg:text-xs">
                OFFLINE TRAINING
              </div>
              <button
                type="button"
                onClick={onStartLocalMode}
                className="group flex min-h-[44px] w-full items-center justify-between rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2.5 text-left transition hover:border-amber-500/70 hover:bg-slate-800/80 lg:px-4 lg:py-3.5"
              >
                <div className="min-w-0 pr-2">
                  <div className="font-display text-xs font-bold uppercase tracking-wider text-slate-100 group-hover:text-amber-400 lg:text-sm">
                    SOLO PRACTICE // BOTS
                  </div>
                  <div className="mt-0.5 hidden text-xs text-slate-400 lg:block">
                    Prueba armas especiales, trampas, mutadores y habilidades sin red
                  </div>
                </div>
                <span className="shrink-0 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-display text-[11px] font-bold text-amber-400 group-hover:border-amber-500/50 lg:text-xs">
                  ENTER
                </span>
              </button>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-800/90 pt-2 font-display text-[10px] uppercase tracking-wider text-slate-500 lg:mt-3.5 lg:pt-3 lg:text-[11px]">
                {isMobileOrTouch ? (
                  <>
                    <span>L-STICK: MOVE</span>
                    <span>R-STICK: AIM &amp; AUTO-FIRE</span>
                    <span>ARC: ABILITY &amp; F</span>
                  </>
                ) : (
                  <>
                    <span>WASD: MOVE</span>
                    <span>LMB: FIRE</span>
                    <span>SPACE/RMB: MODULE</span>
                    <span>1-4: EMOTES</span>
                  </>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
