import Dexie, { type Table } from "dexie";

export interface Conversation {
  id?: string;
  title: string;
  messages: any[];
  category: string;
  tags: string[];
  project: string;
  updatedAt: number;
  conversationId: string;
}

export interface Category {
  id?: string;
  name: string;
  color: string;
  parentCategoryId?: string;
}

export interface Tag {
  id?: string;
  name: string;
  color: string;
}

export interface Settings {
  id?: number;
  apiKey: string;
  autoCategorizeEnabled: boolean;
}

class ChatOrganizerDB extends Dexie {
  conversations!: Table<Conversation>;
  categories!: Table<Category>;
  tags!: Table<Tag>;
  settings!: Table<Settings>;

  constructor() {
    super("ChatOrganizerDB");
    this.version(1).stores({
      conversations: "++id, conversationId, category, project, tags, updatedAt",
      categories: "++id, name, parentCategoryId",
      tags: "++id, name",
      settings: "++id",
    });
  }
}

export const db = new ChatOrganizerDB();
