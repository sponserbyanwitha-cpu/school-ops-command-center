import { BookOpen, CalendarHeart, Megaphone } from "lucide-react";

const groups = [
  { name: "Teaching & Learning", members: 86, icon: BookOpen },
  { name: "School Announcements", members: 238, icon: Megaphone },
  { name: "Staff Wellbeing", members: 124, icon: CalendarHeart },
];

export function Community() {
  return (
    <section aria-labelledby="communities-title" className="flex h-full flex-col">
      <div className="shrink-0 px-4 pt-4 pb-2">
        <h2 id="communities-title" className="text-2xl font-bold">Communities</h2>
        <p className="wa-muted text-xs">Spaces for every part of school life</p>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {groups.map(({ name, members, icon: Icon }) => (
          <li key={name} className="wa-row flex items-center gap-3 px-4 py-3">
            <span className="wa-avatar grid size-12 shrink-0 place-items-center rounded-xl"><Icon className="size-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium">{name}</span>
              <span className="wa-muted block text-sm">{members} members</span>
            </span>
          </li>
        ))}
        <li className="wa-muted px-4 py-4 text-xs leading-5">Keep updates respectful, relevant and safe for the whole school community.</li>
      </ul>
    </section>
  );
}
