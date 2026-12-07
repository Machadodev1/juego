import { useCallback, useEffect, useState } from "react";

const FORCE_TOUCH_STORAGE_KEY = "bala_perdida_force_touch";
const TOUCH_MODE_EVENT = "bala-perdida:touch-mode-change";

function detectTouchOrMobile(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0 ||
    window.innerWidth < 1024
  );
}

function detectPortrait(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerHeight > window.innerWidth;
}

function readForcedTouch(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(FORCE_TOUCH_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export interface MobileControlsState {
  /** Native hardware/viewport detection for mobile/touch devices */
  isTouchDevice: boolean;
  /** Whether touch controls should be active (native detection OR manual override) */
  isMobileOrTouch: boolean;
  /** Manual override toggle for testing touch controls on desktop browsers */
  forceTouchMode: boolean;
  /** True when viewport height exceeds viewport width */
  isPortrait: boolean;
  /** True on compact screens (e.g. mobile landscape or narrow viewports) */
  isCompactViewport: boolean;
  /** True when the OrientationGuard overlay should block vertical mobile screens */
  shouldShowOrientationGuard: boolean;
  setForceTouchMode: (enabled: boolean) => void;
  toggleForceTouchMode: () => void;
}

export function useMobileControls(): MobileControlsState {
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(detectTouchOrMobile);
  const [isPortrait, setIsPortrait] = useState<boolean>(detectPortrait);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280
  );
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerHeight : 720
  );
  const [forceTouchMode, setForceTouchModeState] =
    useState<boolean>(readForcedTouch);

  useEffect(() => {
    const updateViewport = () => {
      setIsTouchDevice(detectTouchOrMobile());
      setIsPortrait(detectPortrait());
      setViewportWidth(window.innerWidth);
      setViewportHeight(window.innerHeight);
    };

    const handleCustomSync = () => {
      setForceTouchModeState(readForcedTouch());
    };

    window.addEventListener("resize", updateViewport);
    window.addEventListener("orientationchange", updateViewport);
    window.addEventListener(TOUCH_MODE_EVENT, handleCustomSync);

    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("orientationchange", updateViewport);
      window.removeEventListener(TOUCH_MODE_EVENT, handleCustomSync);
    };
  }, []);

  const setForceTouchMode = useCallback((enabled: boolean) => {
    try {
      localStorage.setItem(FORCE_TOUCH_STORAGE_KEY, enabled ? "1" : "0");
    } catch {
      // Ignore storage quota / private mode errors
    }
    setForceTouchModeState(enabled);
    window.dispatchEvent(new Event(TOUCH_MODE_EVENT));
  }, []);

  const toggleForceTouchMode = useCallback(() => {
    setForceTouchMode(!readForcedTouch());
  }, [setForceTouchMode]);

  const isMobileOrTouch = isTouchDevice || forceTouchMode;
  const isCompactViewport = viewportWidth < 1024 || viewportHeight < 520;
  const shouldShowOrientationGuard =
    isTouchDevice && isPortrait && viewportWidth < 900;

  return {
    isTouchDevice,
    isMobileOrTouch,
    forceTouchMode,
    isPortrait,
    isCompactViewport,
    shouldShowOrientationGuard,
    setForceTouchMode,
    toggleForceTouchMode,
  };
}
