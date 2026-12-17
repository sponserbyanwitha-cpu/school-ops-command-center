import { useEffect, useRef, useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { Check, Copy, Mic, MicOff, PhoneOff, ShieldCheck, Video, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function VideoConference() {
  const { room } = useSearch({ from: "/workspace/video-conference" });
  const [roomCode, setRoomCode] = useState(room || "staff-room");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraOn, setCameraOn] = useState(true);
  const [microphoneOn, setMicrophoneOn] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  async function startPreview() {
    setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access is not supported by this browser.");
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = media;
      setStream(media);
      setCameraOn(true);
      setMicrophoneOn(true);
    } catch (reason) {
      setError(reason instanceof Error && reason.message ? reason.message : "Camera or microphone permission was not granted. Check your browser permissions and try again.");
    }
  }

  function stopPreview() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStream(null);
  }

  function toggleCamera() {
    const next = !cameraOn;
    streamRef.current?.getVideoTracks().forEach((track) => { track.enabled = next; });
    setCameraOn(next);
  }

  function toggleMicrophone() {
    const next = !microphoneOn;
    streamRef.current?.getAudioTracks().forEach((track) => { track.enabled = next; });
    setMicrophoneOn(next);
  }

  async function copyRoomCode() {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("The room code could not be copied. Select it and copy it manually.");
    }
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <section aria-labelledby="video-title" className="overflow-hidden rounded-2xl border border-border bg-card/85 shadow-card">
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="video-title" className="text-lg font-bold">Video Conference</h2>
            <p className="mt-1 text-sm text-muted-foreground">Room: <span className="font-semibold text-foreground">{roomCode || "staff-room"}</span></p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground"><ShieldCheck className="size-3.5" /> Device preview only</span>
        </div>
        <div className="relative m-4 flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-secondary sm:m-5">
          <video ref={videoRef} autoPlay playsInline muted aria-label="Your camera preview" className={cn("size-full object-cover", !stream && "hidden")} />
          {!stream && (
            <div className="p-8 text-center">
              <span className="mx-auto grid size-20 place-items-center rounded-full bg-background shadow-card"><Video className="size-8 text-primary" /></span>
              <h3 className="mt-5 text-lg font-bold">Ready for your video preview?</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Allow camera and microphone access to check how you look and sound before a meeting.</p>
              <Button onClick={startPreview} className="mt-5"><Video />Start camera preview</Button>
            </div>
          )}
          {stream && <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold">You · Preview</span>}
        </div>
        {error && <p role="alert" className="mx-5 mb-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border p-4">
          <Button variant="outline" size="icon" disabled={!stream} onClick={toggleMicrophone} aria-label={microphoneOn ? "Mute microphone" : "Unmute microphone"} title={microphoneOn ? "Mute microphone" : "Unmute microphone"}>{microphoneOn ? <Mic /> : <MicOff />}</Button>
          <Button variant="outline" size="icon" disabled={!stream} onClick={toggleCamera} aria-label={cameraOn ? "Turn camera off" : "Turn camera on"} title={cameraOn ? "Turn camera off" : "Turn camera on"}>{cameraOn ? <Video /> : <VideoOff />}</Button>
          {stream && <Button variant="destructive" onClick={stopPreview}><PhoneOff />End preview</Button>}
        </div>
      </section>

      <aside className="space-y-5">
        <section className="rounded-2xl border border-border bg-card/85 p-5 shadow-card">
          <h2 className="font-bold">Meeting room</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Use the room code from a scheduled meeting or enter your own.</p>
          <label className="mt-4 grid gap-1.5 text-sm font-medium">Room code
            <Input value={roomCode} onChange={(event) => { setRoomCode(event.target.value); setCopied(false); }} maxLength={80} placeholder="staff-room" />
          </label>
          <Button variant="outline" onClick={copyRoomCode} disabled={!roomCode.trim()} className="mt-3 w-full">{copied ? <Check /> : <Copy />}{copied ? "Room code copied" : "Copy room code"}</Button>
        </section>
        <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <h2 className="text-sm font-bold">Browser-local version</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">This preview uses only your camera and microphone. No other participants are connected and no video is recorded or sent anywhere.</p>
        </section>
      </aside>
    </div>
  );
}
