import { useState, type FormEvent } from "react";
import { Heart, MessageCircle, Megaphone, Send, Users, BookOpen, CalendarHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCloudState } from "@/lib/cloud-state";
import { cn } from "@/lib/utils";
import { initialPosts, initials } from "./data";

const groups = [
  { name: "Teaching & Learning", members: 86, icon: BookOpen },
  { name: "School Announcements", members: 238, icon: Megaphone },
  { name: "Staff Wellbeing", members: 124, icon: CalendarHeart },
];

export function Community() {
  const [posts, setPosts] = useCloudState("workspace.community.posts", initialPosts);
  const [draft, setDraft] = useState("");
  const [audience, setAudience] = useState("Whole school");

  function publish(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setPosts((all) => [{
      id: `post-${Date.now()}`,
      author: "You",
      role: "Staff member",
      audience,
      body,
      time: "Just now",
      likes: 0,
      comments: 0,
      liked: false,
    }, ...all]);
    setDraft("");
  }

  function toggleLike(id: string) {
    setPosts((all) => all.map((post) => post.id === id ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) } : post));
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-5">
        <section aria-labelledby="community-title" className="rounded-2xl border border-border bg-card/85 p-5 shadow-card">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Users className="size-5" /></span>
            <div>
              <h2 id="community-title" className="text-lg font-bold">School Community</h2>
              <p className="text-xs text-muted-foreground">Share updates, ideas and moments with colleagues.</p>
            </div>
          </div>
          <form onSubmit={publish} className="mt-5">
            <label htmlFor="community-post" className="sr-only">Write a community post</label>
            <Textarea id="community-post" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder="Share an update with your school community..." className="min-h-28 resize-y rounded-xl" />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">Post to
                <select value={audience} onChange={(event) => setAudience(event.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-ring">
                  <option>Whole school</option>
                  <option>Staff only</option>
                  <option>Leadership Team</option>
                </select>
              </label>
              <Button type="submit" disabled={!draft.trim()}><Send />Publish post</Button>
            </div>
          </form>
        </section>

        <div className="space-y-4">
          {posts.map((post) => (
            <article key={post.id} className="rounded-2xl border border-border bg-card/85 p-5 shadow-card">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{initials(post.author)}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h3 className="font-bold">{post.author}</h3>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">{post.audience}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{post.role} · {post.time}</p>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{post.body}</p>
              <div className="mt-4 flex items-center gap-5 border-t border-border pt-3">
                <button type="button" onClick={() => toggleLike(post.id)} aria-pressed={post.liked} aria-label={`${post.liked ? "Unlike" : "Like"} ${post.author}'s post`} className={cn("inline-flex items-center gap-2 text-xs font-semibold transition-colors", post.liked ? "text-destructive" : "text-muted-foreground hover:text-foreground")}>
                  <Heart className={cn("size-4", post.liked && "fill-current")} />{post.likes} Likes
                </button>
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground"><MessageCircle className="size-4" />{post.comments} Comments</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <aside className="rounded-2xl border border-border bg-card/85 p-5 shadow-card">
        <h2 className="font-bold">Communities</h2>
        <p className="mt-1 text-xs text-muted-foreground">Spaces for every part of school life.</p>
        <div className="mt-4 grid gap-2">
          {groups.map((group) => {
            const Icon = group.icon;
            return (
              <div key={group.name} className="flex items-center gap-3 rounded-xl bg-secondary/40 p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-background text-primary"><Icon className="size-4" /></span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{group.name}</p>
                  <p className="text-xs text-muted-foreground">{group.members} members</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <p className="text-sm font-semibold">A positive staff space</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Keep updates respectful, relevant and safe for the whole school community.</p>
        </div>
      </aside>
    </div>
  );
}
