import { useState, useRef, useCallback, useEffect } from "react";

// Browser Speech Recognition
const SpeechRecognition =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);

  const accumulatedTranscriptRef = useRef("");
  const sessionFinalRef = useRef("");
  const manualStopRef = useRef(false);
  const currentTranscriptRef = useRef("");

  const start = useCallback(() => {
    if (!SpeechRecognition) {
      console.error("Speech Recognition not supported");
      return;
    }

    if (recognitionRef.current) {
      manualStopRef.current = true;
      try {
        recognitionRef.current.stop();
      } catch (e) { }
    }

    manualStopRef.current = false;
    accumulatedTranscriptRef.current = "";
    sessionFinalRef.current = "";
    currentTranscriptRef.current = "";
    setTranscript("");
    setIsListening(true);

    const setupRecognition = () => {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: any) => {
        const interim: string[] = [];
        const final: string[] = [];
        for (let i = 0; i < event.results.length; i++) {
          const text = event.results[i][0].transcript.trim();
          if (event.results[i].isFinal) {
            final.push(text);
          } else {
            interim.push(text);
          }
        }

        sessionFinalRef.current = final.join(" ");

        const currentTotal = [accumulatedTranscriptRef.current, sessionFinalRef.current, interim.join(" ")]
          .filter(Boolean)
          .join(" ");

        currentTranscriptRef.current = currentTotal;
        setTranscript(currentTotal);
      };

      recognition.onerror = (event: any) => {
        if (event.error === "no-speech" || event.error === "aborted") {
          return;
        }

        console.error("Speech recognition error:", event.error);
        if (event.error === "not-allowed" || event.error === "network") {
          manualStopRef.current = true;
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        if (recognitionRef.current !== recognition) return;

        if (sessionFinalRef.current) {
          accumulatedTranscriptRef.current = [accumulatedTranscriptRef.current, sessionFinalRef.current]
            .filter(Boolean)
            .join(" ");
          sessionFinalRef.current = "";
        }

        if (!manualStopRef.current) {
          // Add a small delay so the browser can release the hardware lock smoothly before restarting
          setTimeout(() => {
            if (!manualStopRef.current) {
              try {
                setupRecognition();
              } catch (e) {
                setIsListening(false);
              }
            }
          }, 250);
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (e) {
        setIsListening(false);
      }
    };

    setupRecognition();
  }, []);

  const stop = useCallback((): string => {
    manualStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) { }
    }
    setIsListening(false);

    return currentTranscriptRef.current;
  }, []);

  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) { }
      }
    };
  }, []);

  return { isListening, transcript, start, stop, supported: !!SpeechRecognition };
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      // Try to pick a good English voice
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) => v.lang.startsWith("en") && v.name.includes("Google")
      ) || voices.find((v) => v.lang.startsWith("en"));
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        resolve();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        resolve();
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    });
  }, []);

  const cancel = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    // Preload voices
    window.speechSynthesis.getVoices();
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return { isSpeaking, speak, cancel };
}
