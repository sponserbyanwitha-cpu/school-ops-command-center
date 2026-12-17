export type ChatMessage = {
  id: string;
  author: string;
  body: string;
  time: string;
  own?: boolean;
  attachment?: Attachment;
};

/** Something sent with the + button. Only its name and details are kept, not the file itself. */
export type Attachment = { kind: "document" | "photo" | "contact"; name: string; detail: string };

export type Contact = { id: string; name: string; role: string; phone: string };

export const contacts: Contact[] = [
  { id: "priya", name: "Priya Nair", role: "Admission counsellor", phone: "+91 90000 10001" },
  { id: "neha", name: "Neha Kapoor", role: "Academic Coordinator", phone: "+91 90000 10002" },
  { id: "vikram", name: "Vikram Shah", role: "HR Manager", phone: "+91 90000 10003" },
  { id: "aarav", name: "Aarav Sharma", role: "Admission Manager", phone: "+91 90000 10004" },
  { id: "karan", name: "Karan Mehta", role: "Accountant", phone: "+91 90000 10005" },
  { id: "meera", name: "Meera Krishnan", role: "Head of English", phone: "+91 90000 10006" },
  { id: "farhan", name: "Farhan Ali", role: "IT Support", phone: "+91 90000 10007" },
];

/** Starts a chat with a contact, or keeps the one that already exists. */
export function openChat(all: Conversation[], contact: Contact): Conversation[] {
  if (all.some((conversation) => conversation.id === contact.id)) return all;
  return [{ id: contact.id, name: contact.name, description: contact.role, members: 2, unread: 0, messages: [] }, ...all];
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export type Conversation = {
  id: string;
  name: string;
  description: string;
  members: number;
  unread: number;
  messages: ChatMessage[];
  favourite?: boolean;
  group?: boolean;
};

export const chatFilters = ["All", "Unread", "Favourites", "Groups"] as const;
export type ChatFilter = (typeof chatFilters)[number];

/** The chats a filter chip shows. */
export function filterConversations(all: Conversation[], filter: ChatFilter): Conversation[] {
  if (filter === "Unread") return all.filter((conversation) => conversation.unread > 0);
  if (filter === "Favourites") return all.filter((conversation) => conversation.favourite === true);
  if (filter === "Groups") return all.filter((conversation) => conversation.group === true);
  return all;
}

/** The chat list, as WhatsApp keeps it: a chat with a person appears only once it has a message; groups always do. */
export function listedConversations(all: Conversation[]): Conversation[] {
  return all.filter((conversation) => conversation.messages.length > 0 || conversation.group === true);
}

/** Moves a chat to the top of the list, as the newest message does. */
export function bumpConversation(all: Conversation[], id: string): Conversation[] {
  const hit = all.find((conversation) => conversation.id === id);
  return hit ? [hit, ...all.filter((conversation) => conversation.id !== id)] : all;
}

/** A new group chat with the chosen contacts; members counts you as well. */
export function makeGroup(name: string, members: Contact[]): Conversation {
  return {
    id: `group-${Date.now()}`,
    name,
    description: members.map((member) => member.name.split(" ")[0]).join(", "),
    members: members.length + 1,
    unread: 0,
    messages: [],
    group: true,
  };
}

export type CommunityPost = {
  id: string;
  author: string;
  role: string;
  audience: string;
  body: string;
  time: string;
  likes: number;
  comments: number;
  liked: boolean;
};

export type Meeting = {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  attendees: string;
  room: string;
  status: "scheduled" | "cancelled";
};

/** Conversations taken out of the workspace; also hidden when an older saved copy still holds them. */
export const removedConversationIds = new Set(["leadership", "admissions", "finance"]);

export type LeaveRequest = {
  id: string;
  type: string;
  from: string;
  to: string;
  reason: string;
  submittedOn: string;
  status: "Pending" | "Withdrawn";
};

export type HrService = { label: string; hint: string; to: "/workspace/leave-requests" | "/hr" };

/** What typing @hr in a chat message offers. */
export const hrServices: HrService[] = [
  { label: "Leave request", hint: "Apply for leave and track it", to: "/workspace/leave-requests" },
  { label: "Expense claim", hint: "Claim back money you spent for work", to: "/hr" },
  { label: "Advance salary", hint: "Ask for part of your salary early", to: "/hr" },
  { label: "Equipment request", hint: "Ask for a laptop or other equipment", to: "/hr" },
  { label: "Payroll and payslips", hint: "See salary and payroll details", to: "/hr" },
  { label: "Resignation", hint: "Submit a resignation request", to: "/hr" },
];

/** Which menu the message box shows: "mention" while an @ is being typed, "hr" once it reads @hr. */
export function mentionMenu(draft: string): "mention" | "hr" | null {
  const token = /(?:^|\s)@(\w*)$/.exec(draft)?.[1]?.toLowerCase();
  if (token === undefined) return null;
  if (token === "hr") return "hr";
  return "hr".startsWith(token) ? "mention" : null;
}

export const leaveTypes = ["Casual leave", "Sick leave", "Earned leave", "Emergency leave", "Unpaid leave"];

/** Days of leave, counting both the first and the last day. 0 when the range is invalid. */
export function countLeaveDays(from: string, to: string) {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return Math.round((end - start) / 86_400_000) + 1;
}

export const initialConversations: Conversation[] = [
  {
    id: "priya",
    name: "Priya Nair",
    description: "Admission counsellor",
    members: 2,
    unread: 0,
    messages: [
      { id: "pn-1", author: "Priya Nair", body: "Could we discuss the new parent enquiry process after lunch?", time: "Mon" },
      { id: "pn-2", author: "You", body: "Yes, 2:30 PM works for me.", time: "Mon", own: true },
    ],
  },
];

export const initialPosts: CommunityPost[] = [
  {
    id: "post-1",
    author: "Neha Kapoor",
    role: "Academic Coordinator",
    audience: "Whole school",
    body: "Our teachers shared some excellent project-based learning ideas this week. Please add your classroom highlights so every department can learn from them.",
    time: "25 min ago",
    likes: 18,
    comments: 4,
    liked: false,
  },
  {
    id: "post-2",
    author: "Vikram Shah",
    role: "HR Manager",
    audience: "Staff only",
    body: "The staff wellbeing session is open for registration. It will cover practical ways to balance busy academic schedules and protect focused work time.",
    time: "2 hr ago",
    likes: 12,
    comments: 2,
    liked: true,
  },
  {
    id: "post-3",
    author: "Aarav Sharma",
    role: "Admission Manager",
    audience: "Whole school",
    body: "Thank you to everyone who supported today's campus tours. Families appreciated meeting the subject teachers and seeing student work across the school.",
    time: "Yesterday",
    likes: 24,
    comments: 7,
    liked: false,
  },
];

export const initialMeetings: Meeting[] = [
  {
    id: "meeting-1",
    title: "Weekly operations review",
    date: "2026-12-10",
    time: "14:30",
    duration: "45 minutes",
    attendees: "Leadership Team",
    room: "operations-review",
    status: "scheduled",
  },
  {
    id: "meeting-2",
    title: "Admission follow-up planning",
    date: "2026-12-11",
    time: "10:00",
    duration: "30 minutes",
    attendees: "Admissions Team",
    room: "admission-planning",
    status: "scheduled",
  },
  {
    id: "meeting-3",
    title: "Academic council check-in",
    date: "2026-12-12",
    time: "11:30",
    duration: "60 minutes",
    attendees: "Academic Council",
    room: "academic-council",
    status: "scheduled",
  },
];

export function initials(name: string) {
  return name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();
}

export function formatMeetingDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${day} ${months[month - 1]} ${year}`;
}

export function formatMeetingTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  if (hours === undefined || minutes === undefined || Number.isNaN(hours) || Number.isNaN(minutes)) return value;
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 || 12;
  return `${hour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export function makeRoomCode(title: string) {
  const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug || "staff-meeting"}-${Date.now().toString(36).slice(-4)}`;
}
