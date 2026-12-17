import { useState, type FormEvent } from "react";
import { Heart, MessageCircle, Send } from "lucide-react";
import { useCloudState } from "@/lib/cloud-state";
import { cn } from "@/lib/utils";
import { initialPosts, initials } from "./data";

export function Updates() {
  const [posts, setPosts] = useCloudState("workspace.community.posts", initialPosts);
  const [draft, setDraft] = useState("");
  const [audience, setAudience] = useState("Whole school");

  function publish(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setPosts((all) => [{ id: `post-${Date.now()}`, author: "You", role: "Staff member", audience, body, time: "Just now", likes: 0, comments: 0, liked: false }, ...all]);
    setDraft("");
  }

  function toggleLike(id: string) {
    setPosts((all) => all.map((post) => post.id === id ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) } : post));
  }

  return (
    <section aria-labelledby="updates-title" className="flex h-full flex-col">
      <div className="shrink-0 px-4 pt-4 pb-2">
        <h2 id="updates-title" className="text-2xl font-bold">Updates</h2>
        <p className="wa-muted text-xs">News and moments shared by your school team</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {posts.map((post) => (
          <article key={post.id} className="wa-row flex gap-3 px-4 py-3">
            <span className="wa-avatar wa-ring grid size-12 shrink-0 place-items-center rounded-full text-sm font-semibold">{initials(post.author)}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <h3 className="min-w-0 flex-1 truncate text-[15px] font-medium">{post.author}</h3>
                <span className="wa-muted shrink-0 text-xs">{post.time}</span>
              </div>
              <p className="wa-muted truncate text-xs">{post.role} · {post.audience}</p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-5">{post.body}</p>
              <div className="mt-2 flex items-center gap-5">
                <button type="button" onClick={() => toggleLike(post.id)} aria-pressed={post.liked} aria-label={`${post.liked ? "Unlike" : "Like"} ${post.author}'s update`} className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", post.liked ? "wa-accent-text" : "wa-muted")}>
                  <Heart className={cn("size-4", post.liked && "fill-current")} />{post.likes}
                </button>
                <span className="wa-muted inline-flex items-center gap-1.5 text-xs font-semibold"><MessageCircle className="size-4" />{post.comments}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      <form onSubmit={publish} className="wa-bar flex shrink-0 items-center gap-2 px-3 py-2.5">
        <select value={audience} onChange={(event) => setAudience(event.target.value)} aria-label="Share with" className="wa-input h-10 shrink-0 rounded-full px-3 text-xs outline-hidden">
          <option>Whole school</option>
          <option>Staff only</option>
        </select>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder="Share an update" aria-label="Share an update" className="wa-input h-10 min-w-0 flex-1 rounded-full px-4 text-sm outline-hidden" />
        <button type="submit" disabled={!draft.trim()} aria-label="Post update" className="wa-accent grid size-10 shrink-0 place-items-center rounded-full disabled:opacity-50"><Send className="size-4" /></button>
      </form>
    </section>
  );
}
