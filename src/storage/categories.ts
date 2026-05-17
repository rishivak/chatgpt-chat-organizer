import { db, type Category, type Tag } from "./db";

export const categoryService = {
  async getAll(): Promise<Category[]> {
    return await db.categories.toArray();
  },

  async getById(id: string): Promise<Category | undefined> {
    return await db.categories.get(id);
  },

  async create(category: Omit<Category, "id">): Promise<string> {
    return await db.categories.add(category);
  },

  async update(id: string, category: Partial<Category>): Promise<number> {
    return await db.categories.update(id, category);
  },

  async delete(id: string): Promise<void> {
    await db.categories.delete(id);
  },

  async getRootCategories(): Promise<Category[]> {
    return await db.categories.where("parentCategoryId").equals(undefined).toArray();
  },

  async getByParent(parentId: string): Promise<Category[]> {
    return await db.categories.where("parentCategoryId").equals(parentId).toArray();
  },
};

export const tagService = {
  async getAll(): Promise<Tag[]> {
    return await db.tags.toArray();
  },

  async getById(id: string): Promise<Tag | undefined> {
    return await db.tags.get(id);
  },

  async create(tag: Omit<Tag, "id">): Promise<string> {
    return await db.tags.add(tag);
  },

  async update(id: string, tag: Partial<Tag>): Promise<number> {
    return await db.tags.update(id, tag);
  },

  async delete(id: string): Promise<void> {
    await db.tags.delete(id);
  },

  async getByName(name: string): Promise<Tag | undefined> {
    return await db.tags.where("name").equals(name).first();
  },
};
