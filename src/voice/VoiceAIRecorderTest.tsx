import { useRef, useState } from "react";
import { supabase } from "../lib/supabase";

export default function VoiceAIRecorderTest() {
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

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    recorder.onstop = async () => {
      const blob = new Blob(chunksRef.current, {
        type: "audio/webm",
      });

      const file = new File(
        [blob],
        "voice.webm",
        {
          type: "audio/webm",
        }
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
        setText("Transcription failed");
        return;
      }

      setText(data?.text || "");
    };

    recorder.start();

    recorderRef.current = recorder;
    setRecording(true);
  }

  function stopRecording() {
    recorderRef.current?.stop();
    recorderRef.current = null;
    setRecording(false);
  }

  return (
    <div>
      <button
        onClick={
          recording
            ? stopRecording
            : startRecording
        }
      >
        {recording ? "🔴 Stop" : "🎤 Start Voice AI"}
      </button>

      <p>{text}</p>
    </div>
  );
}
