import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { AtSign, CheckCheck, ChevronRight, FileText, Image as ImageIcon, Lock, MessageCircle, Plus, Search, Send, Smile, UserRound, Users } from "lucide-react";
import { useCloudState } from "@/lib/cloud-state";
import { cn } from "@/lib/utils";
import { contacts, formatFileSize, hrServices, initialConversations, initials, mentionMenu, openChat, removedConversationIds, type Attachment, type Contact } from "./data";

const attachmentIcons = { document: FileText, photo: ImageIcon, contact: UserRound };
const attachmentLabels = { document: "Document", photo: "Photo", contact: "Contact" };

export function Chats() {
  const [stored, setConversations] = useCloudState("workspace.conversations", initialConversations);
  const conversations = useMemo(() => stored.filter((conversation) => !removedConversationIds.has(conversation.id)), [stored]);
  const [selectedId, setSelectedId] = useState(initialConversations[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [tab, setTab] = useState<"chats" | "contacts">("chats");
  const [attach, setAttach] = useState<"closed" | "menu" | "contacts">("closed");
  const endRef = useRef<HTMLDivElement>(null);
  const documentInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return conversations.filter((conversation) => conversation.name.toLowerCase().includes(search));
  }, [conversations, query]);
  const active = conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0];
  const messageCount = active?.messages.length ?? 0;
  const menu = mentionMenu(draft);

  // Keep the newest message in view, as a messenger does.
  useEffect(() => {
    const list = endRef.current?.parentElement;
    if (list) list.scrollTop = list.scrollHeight;
  }, [active?.id, messageCount]);

  function selectConversation(id: string) {
    setSelectedId(id);
    setConversations((all) => all.map((conversation) => conversation.id === id ? { ...conversation, unread: 0 } : conversation));
  }

  function push(body: string, attachment?: Attachment) {
    if (!active) return;
    const time = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    setConversations((all) => all.map((conversation) => conversation.id === active.id ? {
      ...conversation,
      messages: [...conversation.messages, { id: `message-${Date.now()}`, author: "You", body, time, own: true, ...(attachment ? { attachment } : {}) }],
    } : conversation));
  }

  function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (menu === "mention") return setDraft(draft.replace(/@\w*$/, "@hr"));
    const body = draft.trim();
    if (!body) return;
    push(body);
    setDraft("");
  }

  function sendAttachment(attachment: Attachment) {
    push(`${attachmentLabels[attachment.kind]}: ${attachment.name}`, attachment);
    setAttach("closed");
  }

  function sendFile(kind: "document" | "photo", input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (file) sendAttachment({ kind, name: file.name, detail: formatFileSize(file.size) });
  }

  function startChat(contact: Contact) {
    setConversations((all) => openChat(all, contact));
    setSelectedId(contact.id);
    setTab("chats");
    setQuery("");
  }

  const search = query.trim().toLowerCase();
  const shownContacts = contacts.filter((contact) => contact.name.toLowerCase().includes(search));

  return (
    <section aria-labelledby="chats-title" className="wa grid overflow-hidden rounded-2xl border shadow-card lg:h-[620px] lg:grid-cols-[340px_minmax(0,1fr)]">
      <aside className="wa-list flex min-h-0 flex-col lg:border-r">
        <div className="wa-bar flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h2 id="chats-title" className="text-xl font-bold">Chats</h2>
            <p className="wa-muted text-xs">Team and direct conversations</p>
          </div>
          <button type="button" aria-label="New chat" onClick={() => setTab("contacts")} className="wa-accent grid size-9 shrink-0 place-items-center rounded-full"><MessageCircle className="size-4" /></button>
        </div>
        <label className="wa-search mx-3 my-2 flex h-9 items-center gap-3 rounded-full px-4">
          <Search className="wa-muted size-4 shrink-0" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search or start a new chat" aria-label="Search chats and contacts" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
        </label>
        <div role="tablist" aria-label="Chats and contacts" className="flex px-3 text-sm">
          {(["chats", "contacts"] as const).map((name) => (
            <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className={cn("flex-1 border-b-2 py-2 capitalize", tab === name ? "wa-accent-text border-current font-semibold" : "wa-muted border-transparent")}>{name}</button>
          ))}
        </div>
        <div className="max-h-56 min-h-0 flex-1 overflow-y-auto lg:max-h-none">
          {tab === "chats" && filtered.map((conversation) => {
            const lastMessage = conversation.messages[conversation.messages.length - 1];
            return (
              <button key={conversation.id} type="button" onClick={() => selectConversation(conversation.id)} aria-current={active?.id === conversation.id ? "true" : undefined} className={cn("wa-row flex w-full items-center gap-3 px-3 py-3 text-left", active?.id === conversation.id && "wa-row-active")}>
                <span className="wa-avatar grid size-12 shrink-0 place-items-center rounded-full text-sm font-semibold">{initials(conversation.name)}</span>
                <span className="wa-row-text min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{conversation.name}</span>
                    <span className={cn("shrink-0 text-xs", conversation.unread > 0 ? "wa-accent-text font-semibold" : "wa-muted")}>{lastMessage?.time}</span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5">
                    {lastMessage?.own && <CheckCheck className="wa-tick size-4 shrink-0" />}
                    <span className="wa-muted min-w-0 flex-1 truncate text-sm">{lastMessage?.body ?? "No messages yet"}</span>
                    {conversation.unread > 0 && <span className="wa-accent grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-[11px] font-bold">{conversation.unread}</span>}
                  </span>
                </span>
              </button>
            );
          })}
          {tab === "chats" && filtered.length === 0 && <p className="wa-muted p-5 text-center text-sm">No conversations found.</p>}
          {tab === "contacts" && shownContacts.map((contact) => (
            <button key={contact.id} type="button" onClick={() => startChat(contact)} aria-label={`Chat with ${contact.name}`} className="wa-row flex w-full items-center gap-3 px-3 py-3 text-left">
              <span className="wa-avatar grid size-12 shrink-0 place-items-center rounded-full text-sm font-semibold">{initials(contact.name)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{contact.name}</span>
                <span className="wa-muted block truncate text-sm">{contact.role} · {contact.phone}</span>
              </span>
            </button>
          ))}
          {tab === "contacts" && shownContacts.length === 0 && <p className="wa-muted p-5 text-center text-sm">No contacts found.</p>}
        </div>
      </aside>

      {active ? (
        <div className="flex min-h-[520px] min-w-0 flex-col lg:min-h-0">
          <div className="wa-bar flex items-center gap-3 px-4 py-2.5">
            <span className="wa-avatar grid size-10 shrink-0 place-items-center rounded-full text-xs font-semibold">{initials(active.name)}</span>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-base font-semibold leading-tight">{active.name}</h3>
              <p className="wa-muted truncate text-xs">{active.description}</p>
            </div>
            <span className="wa-muted inline-flex shrink-0 items-center gap-1.5 text-xs"><Users className="size-4" />{active.members}</span>
          </div>
          <div aria-live="polite" className="wa-wall flex-1 space-y-1.5 overflow-y-auto px-4 py-4 sm:px-10">
            <p className="wa-note mx-auto mb-3 flex w-fit max-w-full items-center gap-1.5 rounded-lg px-3 py-1.5 text-center text-xs"><Lock className="size-3 shrink-0" /> Messages are saved only in this browser</p>
            {active.messages.map((message, index) => {
              const previous = active.messages[index - 1];
              const first = !previous || previous.author !== message.author;
              return (
                <div key={message.id} className={cn("flex", message.own ? "justify-end" : "justify-start", first && index > 0 && "pt-2")}>
                  <div className={cn("wa-bubble max-w-[85%] sm:max-w-[65%]", message.own ? "wa-bubble-out" : "wa-bubble-in", first && (message.own ? "wa-tail-out" : "wa-tail-in"))}>
                    {!message.own && first && active.members > 2 && <p className="wa-author text-xs font-semibold">{message.author}</p>}
                    {message.attachment ? (() => {
                      const Icon = attachmentIcons[message.attachment.kind];
                      return (
                        <span className="flex items-center gap-3 py-1">
                          <span className="wa-accent grid size-10 shrink-0 place-items-center rounded-full"><Icon className="size-5" /></span>
                          <span className="min-w-0">
                            <span className="block break-words font-medium">{message.attachment.name}</span>
                            <span className="block text-xs opacity-70">{attachmentLabels[message.attachment.kind]} · {message.attachment.detail}</span>
                          </span>
                        </span>
                      );
                    })() : <span className="whitespace-pre-wrap break-words">{message.body}</span>}
                    <span className="wa-meta">
                      {message.time}
                      {message.own && <CheckCheck aria-label="Read" className="wa-tick size-4" />}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
          <form onSubmit={sendMessage} className="wa-bar relative flex items-center gap-2 px-3 py-2.5">
            {menu && (
              <div role="menu" aria-label={menu === "hr" ? "HR services" : "Mention"} className="wa-list absolute bottom-full left-3 right-3 z-10 mb-1 overflow-hidden rounded-xl border shadow-card sm:right-auto sm:w-80">
                {menu === "mention" ? (
                  <button type="button" role="menuitem" onClick={() => setDraft(draft.replace(/@\w*$/, "@hr"))} className="wa-row flex w-full items-center gap-3 px-3 py-2.5 text-left">
                    <span className="wa-accent grid size-8 shrink-0 place-items-center rounded-full"><AtSign className="size-4" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">@hr</span>
                      <span className="wa-muted block truncate text-xs">Leave request and other HR services</span>
                    </span>
                  </button>
                ) : (
                  <>
                    <p className="wa-muted px-3 pt-2.5 pb-1 text-xs font-semibold uppercase tracking-wide">HR services</p>
                    {hrServices.map((service) => (
                      <Link key={service.label} to={service.to} role="menuitem" className="wa-row flex w-full items-center gap-3 px-3 py-2.5 text-left">
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">{service.label}</span>
                          <span className="wa-muted block truncate text-xs">{service.hint}</span>
                        </span>
                        <ChevronRight className="wa-muted size-4 shrink-0" />
                      </Link>
                    ))}
                  </>
                )}
              </div>
            )}
            {attach !== "closed" && !menu && (
              <div role="menu" aria-label={attach === "menu" ? "Attach" : "Share a contact"} className="wa-list absolute bottom-full left-3 z-10 mb-1 max-h-72 w-64 overflow-y-auto rounded-xl border shadow-card">
                {attach === "menu" ? (
                  <>
                    <button type="button" role="menuitem" onClick={() => documentInput.current?.click()} className="wa-row flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm"><FileText className="size-5 shrink-0 text-violet-500" />Document</button>
                    <button type="button" role="menuitem" onClick={() => photoInput.current?.click()} className="wa-row flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm"><ImageIcon className="size-5 shrink-0 text-sky-500" />Photos</button>
                    <button type="button" role="menuitem" onClick={() => setAttach("contacts")} className="wa-row flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm"><UserRound className="size-5 shrink-0 text-emerald-500" />Contact</button>
                  </>
                ) : contacts.map((contact) => (
                  <button key={contact.id} type="button" role="menuitem" onClick={() => sendAttachment({ kind: "contact", name: contact.name, detail: contact.phone })} className="wa-row flex w-full items-center gap-3 px-3 py-2.5 text-left">
                    <span className="wa-avatar grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold">{initials(contact.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{contact.name}</span>
                      <span className="wa-muted block truncate text-xs">{contact.phone}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            <input ref={documentInput} type="file" hidden aria-label="Choose a document" onChange={(event) => sendFile("document", event.currentTarget)} />
            <input ref={photoInput} type="file" accept="image/*" hidden aria-label="Choose a photo" onChange={(event) => sendFile("photo", event.currentTarget)} />
            <button type="button" aria-label="Attach" aria-expanded={attach !== "closed"} onClick={() => setAttach(attach === "closed" ? "menu" : "closed")} className="wa-muted grid size-9 shrink-0 place-items-center rounded-full"><Plus className={cn("size-6 transition-transform", attach !== "closed" && "rotate-45")} /></button>
            <Smile aria-hidden="true" className="wa-muted size-6 shrink-0" />
            <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={1000} placeholder="Type a message, or @ for HR" aria-label={`Message ${active.name}`} className="wa-input h-10 min-w-0 flex-1 rounded-full px-4 text-sm outline-hidden" />
            <button type="submit" disabled={!draft.trim()} aria-label="Send message" className="wa-accent grid size-10 shrink-0 place-items-center rounded-full transition disabled:opacity-50"><Send className="size-4" /></button>
          </form>
        </div>
      ) : <p className="wa-muted p-8 text-sm">No conversation selected.</p>}
    </section>
  );
}
