import { describe, expect, it } from "vitest";
import { hrServices, initialConversations, mentionMenu } from "../data";

describe("chat @ mentions", () => {
  it("offers a mention while @ is being typed", () => {
    expect(mentionMenu("@")).toBe("mention");
    expect(mentionMenu("hello @h")).toBe("mention");
  });

  it("offers HR services once the message reads @hr", () => {
    expect(mentionMenu("@hr")).toBe("hr");
    expect(mentionMenu("need help @HR")).toBe("hr");
    expect(hrServices[0]?.label).toBe("Leave request");
    expect(hrServices.length).toBeGreaterThan(1);
  });

  it("shows nothing without a matching @", () => {
    expect(mentionMenu("hello")).toBeNull();
    expect(mentionMenu("mail@hr")).toBeNull();
    expect(mentionMenu("@finance")).toBeNull();
    expect(mentionMenu("@hr thanks")).toBeNull();
  });

  it("has no department chats", () => {
    expect(initialConversations.map((c) => c.name)).toEqual(["Priya Nair"]);
  });
});

describe("starting a chat from contacts", () => {
  it("adds a chat for a new contact and never duplicates an existing one", async () => {
    const { contacts, openChat } = await import("../data");
    const neha = contacts.find((contact) => contact.id === "neha")!;
    const opened = openChat(initialConversations, neha);
    expect(opened.map((c) => c.name)).toEqual(["Neha Kapoor", "Priya Nair"]);
    expect(openChat(opened, neha)).toBe(opened);
  });
});

describe("chat filters", () => {
  it("shows unread, favourite and group chats under their own filter", async () => {
    const { contacts, filterConversations, makeGroup } = await import("../data");
    const priya = { ...initialConversations[0]!, unread: 2 };
    const neha = { ...priya, id: "neha", name: "Neha Kapoor", unread: 0, favourite: true };
    const group = makeGroup("Exam team", contacts.slice(0, 2));
    const all = [priya, neha, group];
    expect(filterConversations(all, "All")).toHaveLength(3);
    expect(filterConversations(all, "Unread")).toEqual([priya]);
    expect(filterConversations(all, "Favourites")).toEqual([neha]);
    expect(filterConversations(all, "Groups")).toEqual([group]);
    expect(group.members).toBe(3);
  });
});
