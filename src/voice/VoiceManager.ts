export type VoiceResultCallback = (text: string) => void;

type SpeechRecognitionEventLike = {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
};

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart?: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export class VoiceManager {
  private recognition: SpeechRecognitionInstance | null = null;

  isSupported(): boolean {
    return Boolean(
      window.SpeechRecognition ||
      window.webkitSpeechRecognition
    );
  }

  start(
    callback: VoiceResultCallback,
    onStateChange?: (listening: boolean) => void
  ): void {
    const Recognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!Recognition) {
      alert(
        "Voice input is not supported in this browser. Please use Chrome."
      );
      return;
    }

    this.stop();

    const recognition =
      new Recognition() as unknown as SpeechRecognitionInstance;

    recognition.lang = "te-IN";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
      console.log("🎙️ CrusherOS voice started");
      onStateChange?.(true);
    };

    recognition.onresult = (event) => {
      console.log("🎙️ CrusherOS voice result:", event);

      const transcript =
        event.results?.[0]?.[0]?.transcript?.trim() || "";

      if (transcript) {
        console.log("✅ CrusherOS transcript:", transcript);
        callback(transcript);
      }
    };

    recognition.onerror = (event) => {
      console.error(
        "❌ CrusherOS voice error:",
        event.error
      );

      onStateChange?.(false);

      let message = "Voice input failed.";

      switch (event.error) {
        case "not-allowed":
        case "service-not-allowed":
          message =
            "Microphone permission denied. Please allow microphone access for CrusherOS.";
          break;

        case "audio-capture":
          message =
            "Microphone could not be accessed. Check your phone microphone permission.";
          break;

        case "network":
          message =
            "Voice recognition network error. Please check your internet connection.";
          break;

        case "no-speech":
          message =
            "No speech detected. Please speak clearly after pressing the mic.";
          break;

        case "aborted":
          message = "Voice input was stopped.";
          break;
      }

      alert(message);
    };

    recognition.onend = () => {
      console.log("🎙️ CrusherOS voice ended");
      onStateChange?.(false);
      this.recognition = null;
    };

    this.recognition = recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error(
        "❌ Unable to start CrusherOS voice:",
        error
      );

      onStateChange?.(false);
      this.recognition = null;

      alert(
        "Unable to start microphone. Please check browser microphone permission."
      );
    }
  }

  stop(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore stop errors.
      }

      this.recognition = null;
    }
  }
}
