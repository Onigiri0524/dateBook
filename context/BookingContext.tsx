"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { BookingData, BookingStep } from "@/lib/types";
import { DEFAULT_BOOKING } from "@/lib/types";
import {
  clearAllProgress,
  clearLegacyProgress,
  loadBookingSession,
  saveBookingSession,
} from "@/lib/storage";

interface BookingContextValue {
  step: BookingStep;
  setStep: (step: BookingStep) => void;
  booking: BookingData;
  updateBooking: (patch: Partial<BookingData>) => void;
  yesScale: number;
  setYesScale: (n: number | ((prev: number) => number)) => void;
  noAttempts: number;
  incrementNoAttempts: () => void;
  accepted: boolean;
  setAccepted: (v: boolean) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  musicOn: boolean;
  toggleMusic: () => void;
  resetAll: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

function getInitialState() {
  if (typeof window === "undefined") {
    return {
      step: "proposal" as BookingStep,
      booking: { ...DEFAULT_BOOKING },
      accepted: false,
      darkMode: true,
      musicOn: true,
    };
  }

  clearLegacyProgress();
  const session = loadBookingSession();
  const theme = localStorage.getItem("bookdate-theme");
  const musicPref = localStorage.getItem("bookdate-music");

  return {
    step: session?.step ?? ("proposal" as BookingStep),
    booking: session?.booking ?? { ...DEFAULT_BOOKING },
    accepted: Boolean(session?.accepted),
    darkMode: theme === "light" ? false : true,
    musicOn: musicPref === "off" ? false : true,
  };
}

export function BookingProvider({ children }: { children: ReactNode }) {
  // Prevent hydration mismatches when reading localStorage/session values.
  // The first server render and the first client render both output `null`.
  const [hydrated, setHydrated] = useState(false);

  const [initial] = useState(getInitialState);
  const [step, setStep] = useState<BookingStep>(initial.step);
  const [booking, setBooking] = useState<BookingData>(initial.booking);
  const [yesScale, setYesScale] = useState(1);
  const [noAttempts, setNoAttempts] = useState(0);
  const [accepted, setAccepted] = useState(initial.accepted);
  const [darkMode, setDarkMode] = useState(initial.darkMode);
  const [musicOn, setMusicOn] = useState(initial.musicOn);

  useEffect(() => {
    // Avoid synchronous setState inside the effect body (lint) by toggling
    // hydration on the next frame.
    const id = requestAnimationFrame(() => setHydrated(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !hydrated || !accepted) return;
    if (step === "celebration") return;
    saveBookingSession({ step, booking, accepted: true });
  }, [step, booking, accepted, hydrated]);

  useEffect(() => {
    if (typeof window === "undefined" || !hydrated) return;
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("bookdate-theme", darkMode ? "dark" : "light");
  }, [darkMode, hydrated]);

  useEffect(() => {
    if (typeof window === "undefined" || !hydrated) return;
    localStorage.setItem("bookdate-music", musicOn ? "on" : "off");
  }, [musicOn, hydrated]);

  const updateBooking = useCallback((patch: Partial<BookingData>) => {
    setBooking((prev) => ({ ...prev, ...patch }));
  }, []);

  const incrementNoAttempts = useCallback(() => {
    setNoAttempts((n) => n + 1);
    setYesScale((s) => Math.min(s + 0.08, 2.2));
  }, []);

  const toggleDarkMode = useCallback(() => setDarkMode((d) => !d), []);
  const toggleMusic = useCallback(() => setMusicOn((m) => !m), []);

  const resetAll = useCallback(() => {
    setStep("proposal");
    setBooking({ ...DEFAULT_BOOKING });
    setYesScale(1);
    setNoAttempts(0);
    setAccepted(false);
    clearAllProgress();
  }, []);

  const value = useMemo(
    () => ({
      step,
      setStep,
      booking,
      updateBooking,
      yesScale,
      setYesScale,
      noAttempts,
      incrementNoAttempts,
      accepted,
      setAccepted,
      darkMode,
      toggleDarkMode,
      musicOn,
      toggleMusic,
      resetAll,
    }),
    [
      step,
      booking,
      updateBooking,
      yesScale,
      noAttempts,
      incrementNoAttempts,
      accepted,
      darkMode,
      toggleDarkMode,
      musicOn,
      toggleMusic,
      resetAll,
    ]
  );

  if (!hydrated) return null;

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}
