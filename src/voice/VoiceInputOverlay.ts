import { VoiceManager } from "./VoiceManager";

const voiceManager = new VoiceManager();

const INPUT_SELECTOR = [
  "input:not([type='hidden']):not([type='file']):not([type='checkbox']):not([type='radio'])",
  "textarea",
].join(",");

function isEditable(element: Element): element is HTMLInputElement | HTMLTextAreaElement {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement
  );
}

function setNativeValue(
  element: HTMLInputElement | HTMLTextAreaElement,
  value: string
) {
  const prototype =
    element instanceof HTMLInputElement
      ? HTMLInputElement.prototype
      : HTMLTextAreaElement.prototype;

  const descriptor = Object.getOwnPropertyDescriptor(
    prototype,
    "value"
  );

  descriptor?.set?.call(element, value);

  element.dispatchEvent(
    new Event("input", {
      bubbles: true,
    })
  );

  element.dispatchEvent(
    new Event("change", {
      bubbles: true,
    })
  );
}

function createVoiceButton(
  input: HTMLInputElement | HTMLTextAreaElement
): HTMLButtonElement {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "crusher-voice-button";
  button.textContent = "🎤";
  button.title = "Voice input";

  button.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });

  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    voiceManager.start(
      (text) => {
        setNativeValue(input, text);
      },
      (listening) => {
        button.classList.toggle("crusher-voice-listening", listening);
        button.textContent = listening ? "🔴" : "🎤";
        button.title = listening
          ? "Listening..."
          : "Voice input";
      }
    );
  });

  return button;
}

function attachVoiceButton(input: HTMLInputElement | HTMLTextAreaElement) {
  if (input.dataset.crusherVoiceAttached === "true") {
    return;
  }

  if (!input.isConnected) {
    return;
  }

  input.dataset.crusherVoiceAttached = "true";

  const wrapper = document.createElement("span");
  wrapper.className = "crusher-voice-wrapper";

  input.parentNode?.insertBefore(wrapper, input);
  wrapper.appendChild(input);
  wrapper.appendChild(createVoiceButton(input));
}

function scanInputs() {
  document.querySelectorAll(INPUT_SELECTOR).forEach((element) => {
    if (isEditable(element)) {
      attachVoiceButton(element);
    }
  });
}

export function startVoiceInputOverlay() {
  scanInputs();

  const observer = new MutationObserver(() => {
    scanInputs();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  return () => observer.disconnect();
}
