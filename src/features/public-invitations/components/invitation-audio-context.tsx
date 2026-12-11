"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type InvitationAudioContextValue = {
  hasAudio: boolean;
  isPlaying: boolean;
  hasError: boolean;
  onToggle: () => void;
  onStartFromGesture: () => Promise<void>;
};

const defaultAudioContext: InvitationAudioContextValue = {
  hasAudio: false,
  isPlaying: false,
  hasError: false,
  onToggle: () => {},
  onStartFromGesture: async () => {},
};

const InvitationAudioContext =
  createContext<InvitationAudioContextValue>(defaultAudioContext);

export function InvitationAudioProvider({
  value,
  children,
}: {
  value: InvitationAudioContextValue;
  children: ReactNode;
}) {
  return (
    <InvitationAudioContext.Provider value={value}>
      {children}
    </InvitationAudioContext.Provider>
  );
}

export function useInvitationAudio() {
  return useContext(InvitationAudioContext);
}

type UseInvitationAudioControllerOptions = {
  audioSrc: string | null;
  allowStartFromGesture: boolean;
};

export function useInvitationAudioController({
  audioSrc,
  allowStartFromGesture,
}: UseInvitationAudioControllerOptions) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Clean up playback cleanly when audioSrc changes or the experience unmounts
  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, [audioSrc]);

  const onStartFromGesture = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio || !audioSrc || !allowStartFromGesture) {
      return;
    }

    if (!audio.paused) {
      return;
    }

    try {
      setHasError(false);
      await audio.play();
    } catch {
      setHasError(true);
    }
  }, [allowStartFromGesture, audioSrc]);

  const onToggle = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio || !audioSrc) {
      return;
    }

    if (audio.paused) {
      try {
        setHasError(false);
        await audio.play();
      } catch {
        setHasError(true);
      }
    } else {
      audio.pause();
    }
  }, [audioSrc]);

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
    setHasError(false);
  }, []);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleError = useCallback(() => {
    setIsPlaying(false);
    setHasError(true);
  }, []);

  const contextValue = useMemo<InvitationAudioContextValue>(
    () => ({
      hasAudio: Boolean(audioSrc),
      isPlaying,
      hasError,
      onToggle,
      onStartFromGesture,
    }),
    [audioSrc, hasError, isPlaying, onStartFromGesture, onToggle],
  );

  return {
    audioRef,
    isPlaying,
    hasError,
    onToggle,
    onStartFromGesture,
    handlePlay,
    handlePause,
    handleEnded,
    handleError,
    contextValue,
  };
}
