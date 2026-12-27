type SpeechRecognitionResultEvent = {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
};

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type RecognitionConstructor = new () => Recognition;

declare global {
  interface Window {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  }
}

export function startCustomerReportVoice(
  onResult: (text: string) => void,
  onListening: (value: boolean) => void,
) {
  const Recognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!Recognition) {
    alert("Voice input is not supported in this browser. Please use Chrome or Edge.");
    return;
  }

  const recognition = new Recognition();

  recognition.lang = "te-IN";
  recognition.interimResults = false;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    const text =
      event.results?.[0]?.[0]?.transcript?.trim() || "";

    if (text) {
      onResult(text);
    }
  };

  recognition.onerror = (event) => {
    console.error("Customer report voice error:", event.error);
    onListening(false);
  };

  recognition.onend = () => {
    onListening(false);
  };

  onListening(true);

  try {
    recognition.start();
  } catch (error) {
    console.error(error);
    onListening(false);
  }
}
