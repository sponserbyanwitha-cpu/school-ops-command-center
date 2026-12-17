import { describe, expect, it } from "vitest";
import { bumpConversation, contacts, initialConversations, listedConversations, makeGroup, openChat } from "../data";

describe("chat list", () => {
  it("lists a person only once the chat has a message, and groups always", () => {
    const contact = contacts[0]!;
    const group = makeGroup("Exam team", [contact]);
    const all = [group, ...openChat(initialConversations, contact)];
    expect(listedConversations(all).map((chat) => chat.id)).toEqual([group.id, initialConversations[0]!.id]);
  });

  it("moves the chat with the newest message to the top", () => {
    const all = openChat(initialConversations, contacts[0]!);
    const last = all[all.length - 1]!;
    expect(bumpConversation(all, last.id)[0]).toBe(last);
    expect(bumpConversation(all, last.id)).toHaveLength(all.length);
  });
});
