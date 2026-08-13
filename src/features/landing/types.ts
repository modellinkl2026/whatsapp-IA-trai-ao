export type Step = "intro" | "target" | "phone" | "loading" | "result" | "chats" | "payment";

export type Phase = "cloning" | "success";

export type Gender = "parceiro" | "parceira";

export type FakeChat = {
  name: string;
  initials: string;
  preview: string;
  time: string;
  unread: number;
  accent: string;
  hot?: boolean;
  messages: { from: "them" | "you"; text: string; time: string }[];
};

export type Feature = {
  icon: "location" | "mic" | "gallery" | "trash" | "call" | "ghost";
  title: string;
  desc: string;
};

export type Testimonial = {
  name: string;
  initials: string;
  role: string;
  stars: number;
  text: string;
  accent: string;
};

export type FaqItem = {
  q: string;
  a: string;
};
