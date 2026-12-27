import { useRef, useState } from "react";
import { supabase } from "../lib/supabase";

export default function VoiceAITest() {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [recording, setRecording] = useState(false);
  const [text, setText] = useState("");

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });

    const recorder = new MediaRecorder(stream);

    chunksRef.current = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = async () => {
      const blob = new Blob(chunksRef.current, {
        type: "audio/webm",
      });

      const file = new File(
        [blob],
        "voice.webm",
        { type: "audio/webm" }
      );

      const formData = new FormData();

      formData.append("file", file);

      const { data, error } =
        await supabase.functions.invoke(
          "voice-transcribe",
          {
            body: formData,
          }
        );

      if (error) {
        console.error(error);
        setText("Failed");
        return;
      }

      setText(data?.text || "No text");
    };

    recorder.start();

    recorderRef.current = recorder;
    setRecording(true);
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecording(false);
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-5">
        Voice AI Test
      </h1>

      <button
        className="px-5 py-3 rounded bg-black text-white"
        onClick={
          recording
            ? stopRecording
            : startRecording
        }
      >
        {recording
          ? "🔴 Stop"
          : "🎤 Start Voice AI"}
      </button>

      <p className="mt-5">
        {text}
      </p>
    </div>
  );
}
