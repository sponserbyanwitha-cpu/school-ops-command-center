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
