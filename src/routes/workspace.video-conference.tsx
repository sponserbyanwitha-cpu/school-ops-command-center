import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/page-head";
import { VideoConference } from "@/modules/workspace/VideoConference";

export const Route = createFileRoute("/workspace/video-conference")({
  validateSearch: (search: Record<string, unknown>): { room: string } => ({
    room: typeof search.room === "string" ? search.room : "",
  }),
  head: pageHead("Video Conference", "Preview your camera and microphone in a Manager Edu meeting room."),
  component: VideoConference,
});
