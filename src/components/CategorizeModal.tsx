import { useState } from "react";
import { db, type Conversation } from "../storage/db";
import { categoryService, tagService } from "../storage/categories";
import type { Category, Tag } from "../storage/db";

interface CategorizeModalProps {
  conversation: Conversation;
  onClose: () => void;
  onSave: () => void;
}

export default function CategorizeModal({
  conversation,
  onClose,
  onSave,
}: CategorizeModalProps) {
  const [category, setCategory] = useState(conversation.category);
  const [project, setProject] = useState(conversation.project);
  const [tags, setTags] = useState(conversation.tags.join(", "));
  const [categories, setCategories] = useState<Category[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);

  useState(() => {
    loadCategories();
    loadTags();
  });

  async function loadCategories() {
    const cats = await categoryService.getAll();
    setCategories(cats);
  }

  async function loadTags() {
    const t = await tagService.getAll();
    setAllTags(t);
  }

  async function handleSave() {
    await db.conversations.update(conversation.id!, {
      category,
      project,
      tags: tags.split(",").map((t) => t.trim()).filter((t) => t),
    });
    onSave();
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-[#202123] rounded-lg p-6 w-96 text-white">
        <h2 className="text-xl font-semibold mb-4">Categorize Conversation</h2>
        
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-[#343541] text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Project</label>
          <input
            type="text"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="w-full bg-[#343541] text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Project name"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Tags (comma-separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full bg-[#343541] text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="tag1, tag2, tag3"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
