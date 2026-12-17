import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, AtSign, Check, CheckCheck, ChevronRight, FileText, Image as ImageIcon, Lock, MessageSquarePlus, MoreVertical, Plus, Star, Search, Send, Smile, UserRound, Users, Video } from "lucide-react";
import { useCloudState } from "@/lib/cloud-state";
import { cn } from "@/lib/utils";
import { bumpConversation, listedConversations, chatFilters, contacts, filterConversations, formatFileSize, makeGroup, type ChatFilter, hrServices, initialConversations, initials, mentionMenu, openChat, removedConversationIds, type Attachment, type Contact } from "./data";

const attachmentIcons = { document: FileText, photo: ImageIcon, contact: UserRound };
function Avatar({ group, className }: { group?: boolean | undefined; className: string }) {
  const Icon = group ? Users : UserRound;
  return <span aria-hidden="true" className={cn("wa-avatar grid shrink-0 place-items-center overflow-hidden rounded-full", className)}><Icon className="size-[62%] fill-current" strokeWidth={0} /></span>;
}

const attachmentLabels = { document: "Document", photo: "Photo", contact: "Contact" };

export function Chats() {
  const [stored, setConversations] = useCloudState("workspace.conversations", initialConversations);
  const conversations = useMemo(() => stored.filter((conversation) => !removedConversationIds.has(conversation.id)), [stored]);
  const [selectedId, setSelectedId] = useState(initialConversations[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [tab, setTab] = useState<"chats" | "contacts" | "group">("chats");
  const [filter, setFilter] = useState<ChatFilter>("All");
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupMembers, setGroupMembers] = useState<string[]>([]);
  const [attach, setAttach] = useState<"closed" | "menu" | "contacts">("closed");
  const endRef = useRef<HTMLDivElement>(null);
  const documentInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return filterConversations(listedConversations(conversations), filter).filter((conversation) => conversation.name.toLowerCase().includes(search));
  }, [conversations, query, filter]);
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
    setOpen(true);
    setConversations((all) => all.map((conversation) => conversation.id === id ? { ...conversation, unread: 0 } : conversation));
  }

  function push(body: string, attachment?: Attachment) {
    if (!active) return;
    const time = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    setConversations((all) => bumpConversation(all.map((conversation) => conversation.id === active.id ? {
      ...conversation,
      messages: [...conversation.messages, { id: `message-${Date.now()}`, author: "You", body, time, own: true, ...(attachment ? { attachment } : {}) }],
    } : conversation), active.id));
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
    setOpen(true);
    setTab("chats");
    setQuery("");
  }

  function toggleMember(id: string) {
    setGroupMembers((ids) => ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]);
  }

  function createGroup(event: FormEvent) {
    event.preventDefault();
    const name = groupName.trim();
    if (!name || groupMembers.length === 0) return;
    const group = makeGroup(name, contacts.filter((contact) => groupMembers.includes(contact.id)));
    setConversations((all) => [group, ...all]);
    setSelectedId(group.id);
    setOpen(true);
    setGroupName("");
    setGroupMembers([]);
    setTab("chats");
    setQuery("");
  }

  function toggleFavourite(id: string) {
    setConversations((all) => all.map((conversation) => conversation.id === id ? { ...conversation, favourite: !conversation.favourite } : conversation));
  }

  const unreadCount = listedConversations(conversations).filter((conversation) => conversation.unread > 0).length;
  const search = query.trim().toLowerCase();
  const shownContacts = contacts.filter((contact) => contact.name.toLowerCase().includes(search)).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <section aria-labelledby="chats-title" data-chat-open={open || tab !== "chats" ? "" : undefined} className="wa relative mx-auto flex h-[720px] max-h-[85vh] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl border shadow-card">
      <aside className={cn("wa-list relative min-h-0 flex-1 flex-col", open ? "hidden" : "flex")}>
        {tab === "chats" ? (
          <div className="relative flex items-center justify-between px-4 pt-4 pb-1">
            <h2 id="chats-title" className="wa-accent-text text-2xl font-bold">Chats</h2>
            <div className="flex items-center gap-1">
              <Link to="/workspace/meetings" aria-label="Meetings" title="Meetings" className="grid size-9 place-items-center rounded-full"><Video className="size-5" /></Link>
              <button type="button" aria-label="More options" aria-expanded={more} onClick={() => setMore(!more)} className="grid size-9 place-items-center rounded-full"><MoreVertical className="size-5" /></button>
            </div>
            {more && (
              <div role="menu" aria-label="More options" className="wa-menu absolute top-12 right-3 z-10 w-48 overflow-hidden rounded-xl py-1 shadow-lg">
                <button type="button" role="menuitem" onClick={() => { setMore(false); setTab("group"); }} className="block w-full px-4 py-2.5 text-left text-sm">New group</button>
                <Link to="/workspace/leave-requests" role="menuitem" className="block px-4 py-2.5 text-sm">Leave request</Link>
                <Link to="/hr" role="menuitem" className="block px-4 py-2.5 text-sm">HR services</Link>
              </div>
            )}
          </div>
        ) : (
          <div className="wa-bar flex items-center gap-4 px-4 py-3">
            <button type="button" aria-label="Back" onClick={() => { setTab(tab === "group" ? "contacts" : "chats"); setQuery(""); }} className="grid size-9 shrink-0 place-items-center rounded-full"><ArrowLeft className="size-5" /></button>
            <div className="min-w-0">
              <h2 id="chats-title" className="text-lg font-semibold leading-tight">{tab === "group" ? "New group" : "Select contact"}</h2>
              <p className="wa-muted text-xs">{tab === "group" ? `${groupMembers.length} of ${contacts.length} selected` : `${contacts.length} contacts`}</p>
            </div>
          </div>
        )}
        <label className="wa-search mx-3 my-2 flex h-11 shrink-0 items-center gap-3 rounded-full px-4">
          <Search className="wa-muted size-4 shrink-0" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tab === "chats" ? "Search or start a new chat" : "Search name"} aria-label={tab === "chats" ? "Search chats" : "Search contacts"} className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
        </label>
        {tab === "chats" && (
          <div aria-label="Chat filters" className="flex shrink-0 gap-2 overflow-x-auto px-3 pt-1 pb-2">
            {chatFilters.map((name) => (
              <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium", filter === name ? "wa-chip-on" : "wa-chip")}>{name}{name === "Unread" && unreadCount > 0 && ` ${unreadCount}`}</button>
            ))}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto pb-20">
          {tab === "chats" && filtered.map((conversation) => {
            const lastMessage = conversation.messages[conversation.messages.length - 1];
            const PreviewIcon = lastMessage?.attachment ? attachmentIcons[lastMessage.attachment.kind] : null;
            const preview = lastMessage?.attachment ? (lastMessage.attachment.kind === "photo" ? "Photo" : lastMessage.attachment.name) : lastMessage?.body ?? "You created this group";
            return (
              <button key={conversation.id} type="button" onClick={() => selectConversation(conversation.id)} className="wa-chat flex w-full items-center gap-3.5 px-4 py-2.5 text-left">
                <Avatar group={conversation.group} className="size-[52px]" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="min-w-0 flex-1 truncate text-[17px] font-semibold leading-6">{conversation.name}</span>
                    <span className={cn("shrink-0 text-xs", conversation.unread > 0 ? "wa-accent-text font-semibold" : "wa-muted")}>{lastMessage?.time}</span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-1">
                    {lastMessage?.own && <CheckCheck aria-label="Read" className="wa-tick size-[18px] shrink-0" />}
                    {conversation.group && lastMessage && !lastMessage.own && <span className="wa-muted shrink-0 text-sm">{lastMessage.author.split(" ")[0]}:</span>}
                    {PreviewIcon && <PreviewIcon className="wa-muted size-4 shrink-0" />}
                    <span className="wa-muted min-w-0 flex-1 truncate text-sm">{preview}</span>
                    {conversation.favourite && <Star aria-label="Favourite" className="wa-muted size-3.5 shrink-0 fill-current" />}
                    {conversation.unread > 0 && <span className="wa-accent grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-[11px] font-bold">{conversation.unread}</span>}
                  </span>
                </span>
              </button>
            );
          })}
          {tab === "chats" && filtered.length === 0 && <p className="wa-muted p-5 text-center text-sm">{search ? "No chats found." : filter === "All" ? "No chats yet. Tap the green button to start one." : `No ${filter.toLowerCase()} chats yet.`}</p>}
          {tab === "chats" && filtered.length > 0 && <p className="wa-muted flex items-center justify-center gap-1.5 px-6 pt-5 text-center text-xs"><Lock className="size-3 shrink-0" /> Your messages are saved only in this browser</p>}
          {tab === "contacts" && !search && (
            <button type="button" onClick={() => setTab("group")} className="wa-row flex w-full items-center gap-3 px-3 py-3 text-left">
              <span className="wa-accent grid size-12 shrink-0 place-items-center rounded-full"><Users className="size-5" /></span>
              <span className="text-[15px] font-medium">New group</span>
            </button>
          )}
          {tab === "group" && (
            <form onSubmit={createGroup} className="flex items-center gap-2 px-3 py-3">
              <input value={groupName} onChange={(event) => setGroupName(event.target.value)} maxLength={40} placeholder="Group name" aria-label="Group name" className="wa-search h-10 min-w-0 flex-1 rounded-full px-4 text-sm outline-hidden" />
              <button type="submit" disabled={!groupName.trim() || groupMembers.length === 0} aria-label="Create group" className="wa-accent grid size-10 shrink-0 place-items-center rounded-full disabled:opacity-50"><Check className="size-5" /></button>
            </form>
          )}
          {tab !== "chats" && shownContacts.map((contact, index) => {
            const picked = groupMembers.includes(contact.id);
            return (
              <div key={contact.id}>
                {index === 0 && <p className="wa-muted px-4 pt-4 pb-2 text-sm font-medium">Contacts on Manager Edu</p>}
                <button type="button" onClick={() => tab === "group" ? toggleMember(contact.id) : startChat(contact)} aria-label={tab === "group" ? `Add ${contact.name}` : `Chat with ${contact.name}`} aria-pressed={tab === "group" ? picked : undefined} className="wa-row flex w-full items-center gap-3 px-3 py-3 text-left">
                  <Avatar className="size-12" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{contact.name}</span>
                    <span className="wa-muted block truncate text-sm">{contact.role}</span>
                  </span>
                  {tab === "group" && <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", picked ? "wa-accent border-transparent" : "wa-muted border-current")}>{picked && <Check className="size-3.5" />}</span>}
                </button>
              </div>
            );
          })}
          {tab !== "chats" && shownContacts.length === 0 && <p className="wa-muted p-5 text-center text-sm">No contacts found.</p>}
        </div>
        {tab === "chats" && (
          <button type="button" aria-label="New chat" onClick={() => { setTab("contacts"); setQuery(""); }} className="wa-accent absolute right-4 bottom-4 grid size-14 place-items-center rounded-2xl shadow-lg"><MessageSquarePlus className="size-6" /></button>
        )}
      </aside>

      {open && active ? (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="wa-bar flex items-center gap-2 px-2 py-2.5">
            <button type="button" aria-label="Back to chats" onClick={() => setOpen(false)} className="grid size-9 shrink-0 place-items-center rounded-full"><ArrowLeft className="size-5" /></button>
            <Avatar group={active.group} className="size-10" />
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-base font-semibold leading-tight">{active.name}</h3>
              <p className="wa-muted truncate text-xs">{active.description}</p>
            </div>
            <button type="button" aria-label={active.favourite ? "Remove from favourites" : "Add to favourites"} aria-pressed={active.favourite === true} onClick={() => toggleFavourite(active.id)} className="grid size-9 shrink-0 place-items-center rounded-full"><Star className={cn("size-5", active.favourite ? "fill-amber-400 text-amber-400" : "wa-muted")} /></button>
            <span className="wa-muted inline-flex shrink-0 items-center gap-1.5 text-xs"><Users className="size-4" />{active.members}</span>
          </div>
          <div aria-live="polite" className="wa-wall flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
            <p className="wa-note mx-auto mb-3 flex w-fit max-w-full items-center gap-1.5 rounded-lg px-3 py-1.5 text-center text-xs"><Lock className="size-3 shrink-0" /> Messages are saved only in this browser</p>
            {active.messages.map((message, index) => {
              const previous = active.messages[index - 1];
              const first = !previous || previous.author !== message.author;
              return (
                <div key={message.id} className={cn("flex", message.own ? "justify-end" : "justify-start", first && index > 0 && "pt-2")}>
                  <div className={cn("wa-bubble max-w-[85%]", message.own ? "wa-bubble-out" : "wa-bubble-in", first && (message.own ? "wa-tail-out" : "wa-tail-in"))}>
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
      ) : null}
    </section>
  );
}
