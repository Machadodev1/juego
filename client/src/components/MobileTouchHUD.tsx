import React, { useEffect, useMemo, useRef, useState } from "react";
import { Hand, Smile } from "lucide-react";
import type {
  AbilityType,
  EmoteType,
  LootItemState,
  PlayerState,
} from "@shared/types";
import { ABILITY_META, EMOTE_LIST, WEAPON_META } from "../constants";
import { LOOT_PICKUP_RADIUS } from "../game/ArenaRenderer";
import type { InputManager } from "../game/InputManager";
import { AbilityVectorIcon } from "./TacticalIcons";

interface MobileTouchHUDProps {
  visible: boolean;
  localPlayer?: PlayerState;
  lootItems?: Record<string, LootItemState>;
  inputManagerRef: React.MutableRefObject<InputManager | null>;
  onTriggerAbility: () => void;
  onTriggerEmote: (emote: EmoteType) => void;
}

const JOYSTICK_SIZE = 124;
const JOYSTICK_RADIUS = JOYSTICK_SIZE / 2;
const KNOB_MAX_TRAVEL = 42;
const MOVE_DEADZONE = 0.15;
const AIM_DEADZONE = 0.1;
const AUTO_FIRE_THRESHOLD = 0.65;
// sin(22.5°) ≈ 0.3827 for exact 8-direction sector mapping
const EIGHT_DIR_THRESHOLD = Math.sin(Math.PI / 8);

interface StickVisualState {
  active: boolean;
  dx: number;
  dy: number;
  magnitude: number;
  firing: boolean;
}

const INITIAL_STICK: StickVisualState = {
  active: false,
  dx: 0,
  dy: 0,
  magnitude: 0,
  firing: false,
};

export const MobileTouchHUD: React.FC<MobileTouchHUDProps> = ({
  visible,
  localPlayer,
  lootItems = {},
  inputManagerRef,
  onTriggerAbility,
  onTriggerEmote,
}) => {
  const [moveStick, setMoveStick] = useState<StickVisualState>(INITIAL_STICK);
  const [aimStick, setAimStick] = useState<StickVisualState>(INITIAL_STICK);
  const [emotesOpen, setEmotesOpen] = useState(false);

  const moveZoneRef = useRef<HTMLDivElement | null>(null);
  const aimZoneRef = useRef<HTMLDivElement | null>(null);
  const movePointerIdRef = useRef<number | null>(null);
  const aimPointerIdRef = useRef<number | null>(null);
  const moveCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const aimCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const isControlActive = visible && Boolean(localPlayer && localPlayer.alive);

  // Reset virtual inputs whenever player dies, respawns, HUD hides, or unmounts
  useEffect(() => {
    const forceReleaseAll = () => {
      movePointerIdRef.current = null;
      aimPointerIdRef.current = null;
      setMoveStick(INITIAL_STICK);
      setAimStick(INITIAL_STICK);
      setEmotesOpen(false);
      inputManagerRef.current?.resetVirtualInputs();
    };

    if (!isControlActive) {
      forceReleaseAll();
      return;
    }

    const handleGlobalPointerEnd = (e: PointerEvent) => {
      if (movePointerIdRef.current === e.pointerId) {
        movePointerIdRef.current = null;
        setMoveStick(INITIAL_STICK);
        inputManagerRef.current?.setVirtualMove(false, false, false, false);
      }
      if (aimPointerIdRef.current === e.pointerId) {
        aimPointerIdRef.current = null;
        setAimStick(INITIAL_STICK);
        inputManagerRef.current?.setVirtualAim(false, 0, false, 0);
      }
    };

    window.addEventListener("pointerup", handleGlobalPointerEnd);
    window.addEventListener("pointercancel", handleGlobalPointerEnd);
    window.addEventListener("blur", forceReleaseAll);

    return () => {
      window.removeEventListener("pointerup", handleGlobalPointerEnd);
      window.removeEventListener("pointercancel", handleGlobalPointerEnd);
      window.removeEventListener("blur", forceReleaseAll);
      forceReleaseAll();
    };
  }, [isControlActive, inputManagerRef]);

  const nearbyLoot = useMemo(() => {
    if (!localPlayer || !localPlayer.alive || localPlayer.isDowned) return null;
    let closest: LootItemState | null = null;
    let bestSq = LOOT_PICKUP_RADIUS * LOOT_PICKUP_RADIUS;
    for (const item of Object.values(lootItems)) {
      const dSq = (localPlayer.x - item.x) ** 2 + (localPlayer.y - item.y) ** 2;
      if (dSq <= bestSq) {
        bestSq = dSq;
        closest = item;
      }
    }
    return closest;
  }, [localPlayer, lootItems]);

  if (!isControlActive || !localPlayer) {
    return null;
  }

  const activeAbility: AbilityType = localPlayer.ability || "dash";
  const abilityInfo = ABILITY_META[activeAbility] || ABILITY_META.dash;
  const maxCdMs = abilityInfo.cooldownSec * 1000;
  const remCdMs = Math.max(0, localPlayer.abilityCooldownMs ?? 0);
  const cdRatio = maxCdMs > 0 ? Math.min(1, remCdMs / maxCdMs) : 0;
  const abilityDisabled = remCdMs > 0 || localPlayer.isDowned;

  // Radial progress ring geometry for ability cooldown
  const ringR = 28;
  const ringCircumference = 2 * Math.PI * ringR;
  const ringDashOffset = ringCircumference * cdRatio;

  // --- LEFT JOYSTICK (MOVEMENT) ---
  const updateMoveFromPoint = (clientX: number, clientY: number) => {
    const rawDx = clientX - moveCenterRef.current.x;
    const rawDy = clientY - moveCenterRef.current.y;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedDist = Math.min(dist, KNOB_MAX_TRAVEL);
    const angle = dist > 0.001 ? Math.atan2(rawDy, rawDx) : 0;
    const dx = Math.cos(angle) * clampedDist;
    const dy = Math.sin(angle) * clampedDist;
    const magnitude = clampedDist / KNOB_MAX_TRAVEL;

    setMoveStick({ active: true, dx, dy, magnitude, firing: false });

    if (magnitude < MOVE_DEADZONE) {
      inputManagerRef.current?.setVirtualMove(false, false, false, false);
      return;
    }

    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    inputManagerRef.current?.setVirtualMove(
      ny < -EIGHT_DIR_THRESHOLD,
      ny > EIGHT_DIR_THRESHOLD,
      nx < -EIGHT_DIR_THRESHOLD,
      nx > EIGHT_DIR_THRESHOLD
    );
  };

  const handleMovePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (movePointerIdRef.current !== null) return;
    movePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);

    const rect = moveZoneRef.current?.getBoundingClientRect();
    if (rect) {
      moveCenterRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    } else {
      moveCenterRef.current = { x: e.clientX, y: e.clientY };
    }
    updateMoveFromPoint(e.clientX, e.clientY);
  };

  const handleMovePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (movePointerIdRef.current !== e.pointerId) return;
    updateMoveFromPoint(e.clientX, e.clientY);
  };

  const handleMovePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (movePointerIdRef.current !== e.pointerId) return;
    movePointerIdRef.current = null;
    setMoveStick(INITIAL_STICK);
    inputManagerRef.current?.setVirtualMove(false, false, false, false);
  };

  // --- RIGHT JOYSTICK (AIM + AUTO-FIRE > 65%) ---
  const updateAimFromPoint = (clientX: number, clientY: number) => {
    const rawDx = clientX - aimCenterRef.current.x;
    const rawDy = clientY - aimCenterRef.current.y;
    const dist = Math.hypot(rawDx, rawDy);
    const clampedDist = Math.min(dist, KNOB_MAX_TRAVEL);
    const angle = dist > 0.001 ? Math.atan2(rawDy, rawDx) : 0;
    const dx = Math.cos(angle) * clampedDist;
    const dy = Math.sin(angle) * clampedDist;
    const magnitude = clampedDist / KNOB_MAX_TRAVEL;
    const shouldFire = magnitude >= AUTO_FIRE_THRESHOLD;

    setAimStick({
      active: true,
      dx,
      dy,
      magnitude,
      firing: shouldFire,
    });

    if (magnitude >= AIM_DEADZONE) {
      inputManagerRef.current?.setVirtualAim(
        true,
        angle,
        shouldFire,
        magnitude
      );
    } else {
      inputManagerRef.current?.setVirtualAim(false, angle, false, 0);
    }
  };

  const handleAimPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (aimPointerIdRef.current !== null) return;
    aimPointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);

    const rect = aimZoneRef.current?.getBoundingClientRect();
    if (rect) {
      aimCenterRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    } else {
      aimCenterRef.current = { x: e.clientX, y: e.clientY };
    }
    updateAimFromPoint(e.clientX, e.clientY);
  };

  const handleAimPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (aimPointerIdRef.current !== e.pointerId) return;
    updateAimFromPoint(e.clientX, e.clientY);
  };

  const handleAimPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (aimPointerIdRef.current !== e.pointerId) return;
    aimPointerIdRef.current = null;
    setAimStick(INITIAL_STICK);
    inputManagerRef.current?.setVirtualAim(false, 0, false, 0);
  };

  const handleInteractTap = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    inputManagerRef.current?.triggerInteract();
  };

  const handleAbilityTap = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!abilityDisabled) {
      onTriggerAbility();
    }
  };

  const nearbyLootLabel = nearbyLoot
    ? nearbyLoot.kind === "medkit"
      ? "MEDKIT"
      : nearbyLoot.kind === "shield"
      ? "SHIELD"
      : WEAPON_META[nearbyLoot.weaponType || "rifle"].code
    : null;

  return (
    <div className="touch-game-surface pointer-events-none fixed inset-0 z-30">
      {/* QUICK EMOTE MENU — Top Right (below Audio/Exit controls) */}
      <div
        className="pointer-events-auto fixed top-12 z-30 flex items-center gap-1.5"
        style={{ right: "max(0.75rem, env(safe-area-inset-right, 0px))" }}
      >
        {emotesOpen && (
          <div className="flex items-center gap-1 rounded-lg border border-slate-700/90 bg-slate-900/90 p-1 shadow-xl backdrop-blur-md">
            {EMOTE_LIST.map((em) => (
              <button
                key={em.id}
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTriggerEmote(em.id);
                  setEmotesOpen(false);
                }}
                aria-label={`Emote ${em.label}`}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-700/80 bg-slate-950/90 text-sm font-bold text-slate-100 active:scale-95 active:border-amber-400"
              >
                {em.icon}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            setEmotesOpen((prev) => !prev);
          }}
          aria-label="Toggle quick emotes"
          className={`flex h-9 w-9 items-center justify-center rounded-lg border shadow-lg backdrop-blur-md transition active:scale-95 ${
            emotesOpen
              ? "border-amber-500 bg-amber-500/20 text-amber-300"
              : "border-slate-700/80 bg-slate-900/85 text-slate-300"
          }`}
        >
          <Smile className="h-4 w-4" />
        </button>
      </div>

      {/* LEFT VIRTUAL JOYSTICK — Movement (Bottom Left) */}
      <div
        className="pointer-events-auto fixed flex items-center justify-center"
        style={{
          left: "max(1.25rem, env(safe-area-inset-left, 0px))",
          bottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div
          ref={moveZoneRef}
          onPointerDown={handleMovePointerDown}
          onPointerMove={handleMovePointerMove}
          onPointerUp={handleMovePointerEnd}
          onPointerCancel={handleMovePointerEnd}
          onLostPointerCapture={handleMovePointerEnd}
          style={{ width: JOYSTICK_SIZE, height: JOYSTICK_SIZE }}
          className={`touch-game-surface relative flex items-center justify-center rounded-full border-2 backdrop-blur-sm transition-colors ${
            moveStick.active
              ? "border-amber-400/75 bg-slate-900/65"
              : "border-slate-600/60 bg-slate-900/50"
          }`}
        >
          {/* Subtle directional crosshair ticks */}
          <span className="pointer-events-none absolute top-2 h-2 w-0.5 rounded-full bg-slate-500/50" />
          <span className="pointer-events-none absolute bottom-2 h-2 w-0.5 rounded-full bg-slate-500/50" />
          <span className="pointer-events-none absolute left-2 h-0.5 w-2 rounded-full bg-slate-500/50" />
          <span className="pointer-events-none absolute right-2 h-0.5 w-2 rounded-full bg-slate-500/50" />

          {/* Inner deadzone ring */}
          <div
            className="pointer-events-none rounded-full border border-slate-500/25"
            style={{
              width: JOYSTICK_RADIUS * 0.55,
              height: JOYSTICK_RADIUS * 0.55,
            }}
          />

          {/* Tactile thumb knob */}
          <div
            style={{
              transform: `translate3d(${moveStick.dx}px, ${moveStick.dy}px, 0)`,
            }}
            className={`pointer-events-none absolute flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-lg transition-colors ${
              moveStick.active
                ? "border-white/90 bg-amber-500/90 shadow-amber"
                : "border-slate-200/70 bg-amber-500/75"
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-slate-950/50" />
          </div>
        </div>
      </div>

      {/* RIGHT ZONE — Aim/Auto-Fire Joystick + Arc of Quick Action Buttons */}
      <div
        className="pointer-events-none fixed"
        style={{
          right: "max(1.25rem, env(safe-area-inset-right, 0px))",
          bottom: "max(1.25rem, env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div className="relative flex items-center justify-center">
          {/* ABILITY BUTTON (w-16 h-16) — Top-Left arc of Right Joystick */}
          <button
            type="button"
            onPointerDown={handleAbilityTap}
            disabled={abilityDisabled}
            aria-label={`Activate ${abilityInfo.code}`}
            className={`touch-game-surface pointer-events-auto absolute -left-14 -top-12 flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 shadow-xl backdrop-blur-md transition active:scale-95 ${
              abilityDisabled
                ? "border-slate-700/80 bg-slate-900/80 text-slate-500"
                : "border-amber-400/90 bg-slate-900/85 text-amber-400 shadow-amber"
            }`}
          >
            {/* Radial cooldown SVG ring */}
            <svg
              viewBox="0 0 64 64"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="32"
                cy="32"
                r={ringR}
                fill="none"
                stroke="rgba(15,23,42,0.7)"
                strokeWidth="3.5"
              />
              {remCdMs > 0 && (
                <circle
                  cx="32"
                  cy="32"
                  r={ringR}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3.5"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringDashOffset}
                  strokeLinecap="round"
                />
              )}
            </svg>

            {remCdMs > 0 ? (
              <span className="relative z-10 font-display text-sm font-bold text-amber-300">
                {(remCdMs / 1000).toFixed(1)}
              </span>
            ) : (
              <AbilityVectorIcon
                ability={activeAbility}
                className="relative z-10 h-6 w-6"
              />
            )}
            <span className="relative z-10 mt-0.5 font-display text-[8px] font-bold uppercase tracking-widest text-slate-300">
              {abilityInfo.code}
            </span>
          </button>

          {/* CONTEXTUAL INTERACT BUTTON (w-12 h-12) — Left of Right Joystick */}
          <div className="pointer-events-auto absolute -left-16 bottom-3 flex flex-col items-center">
            {nearbyLootLabel && (
              <span className="pointer-events-none mb-1 whitespace-nowrap rounded border border-amber-500/60 bg-slate-950/95 px-1.5 py-0.5 font-display text-[9px] font-bold uppercase tracking-wider text-amber-300 shadow">
                {nearbyLootLabel}
              </span>
            )}
            <button
              type="button"
              onPointerDown={handleInteractTap}
              aria-label="Interact or pickup"
              className={`touch-game-surface flex h-12 w-12 flex-col items-center justify-center rounded-full border-2 shadow-lg backdrop-blur-md transition active:scale-95 ${
                nearbyLoot
                  ? "animate-pulse border-amber-400 bg-amber-500/25 text-amber-300 shadow-amber"
                  : "border-slate-700/70 bg-slate-900/60 text-slate-400"
              }`}
            >
              <Hand className="h-4 w-4" />
              <span className="font-display text-[8px] font-bold uppercase tracking-wider">
                F
              </span>
            </button>
          </div>

          {/* RIGHT VIRTUAL JOYSTICK — Aim & Auto-Fire */}
          <div
            ref={aimZoneRef}
            onPointerDown={handleAimPointerDown}
            onPointerMove={handleAimPointerMove}
            onPointerUp={handleAimPointerEnd}
            onPointerCancel={handleAimPointerEnd}
            onLostPointerCapture={handleAimPointerEnd}
            style={{ width: JOYSTICK_SIZE, height: JOYSTICK_SIZE }}
            className={`touch-game-surface pointer-events-auto relative flex items-center justify-center rounded-full border-2 backdrop-blur-sm transition-all ${
              aimStick.firing
                ? "border-red-500 bg-red-950/45 shadow-[0_0_24px_rgba(239,68,68,0.55)]"
                : aimStick.active
                ? "border-amber-400/85 bg-slate-900/65 shadow-amber"
                : "border-slate-600/60 bg-slate-900/50"
            }`}
          >
            {/* 65% Auto-Fire threshold ring */}
            <div
              className={`pointer-events-none rounded-full border border-dashed transition-colors ${
                aimStick.firing
                  ? "border-red-400/80"
                  : "border-amber-500/40"
              }`}
              style={{
                width: JOYSTICK_SIZE * AUTO_FIRE_THRESHOLD,
                height: JOYSTICK_SIZE * AUTO_FIRE_THRESHOLD,
              }}
            />

            {/* Subtle FIRE label at bottom of ring */}
            <span
              className={`pointer-events-none absolute bottom-2 font-display text-[8px] font-bold uppercase tracking-widest ${
                aimStick.firing ? "text-red-300" : "text-slate-500"
              }`}
            >
              {aimStick.firing ? "FIRING" : "AIM"}
            </span>

            {/* Aim thumb knob */}
            <div
              style={{
                transform: `translate3d(${aimStick.dx}px, ${aimStick.dy}px, 0)`,
              }}
              className={`pointer-events-none absolute flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-lg transition-colors ${
                aimStick.firing
                  ? "border-amber-200 bg-gradient-to-br from-amber-500 to-red-600 shadow-[0_0_16px_rgba(245,158,11,0.75)]"
                  : aimStick.active
                  ? "border-amber-200 bg-amber-500/85"
                  : "border-slate-300/70 bg-slate-700/80"
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full border-2 ${
                  aimStick.firing
                    ? "border-white bg-red-300"
                    : "border-amber-300 bg-slate-950/60"
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
