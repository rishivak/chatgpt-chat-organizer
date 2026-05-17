import { useState, useEffect } from "react";
import { Storage } from "@plasmohq/storage";
import { db, type Settings } from "../storage/db";
import { categoryService, tagService } from "../storage/categories";
import type { Category, Tag } from "../storage/db";
import "../style.css";

const storage = new Storage();

function Index() {
  const [apiKey, setApiKey] = useState("");
  const [autoCategorizeEnabled, setAutoCategorizeEnabled] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newTagName, setNewTagName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
    loadCategories();
    loadTags();
  }, []);

  async function loadSettings() {
    const settings = await db.settings.toArray();
    if (settings.length > 0) {
      const setting = settings[0];
      setApiKey(setting.apiKey);
      setAutoCategorizeEnabled(setting.autoCategorizeEnabled);
    }
  }

  async function loadCategories() {
    const cats = await categoryService.getAll();
    setCategories(cats);
  }

  async function loadTags() {
    const t = await tagService.getAll();
    setTags(t);
  }

  async function saveSettings() {
    const existingSettings = await db.settings.toArray();
    if (existingSettings.length > 0) {
      await db.settings.update(existingSettings[0].id!, {
        apiKey,
        autoCategorizeEnabled,
      });
    } else {
      await db.settings.add({
        apiKey,
        autoCategorizeEnabled,
      });
    }
    alert("Settings saved!");
  }

  async function addCategory() {
    if (!newCategoryName.trim()) return;
    await categoryService.create({
      name: newCategoryName,
      color: "#3498db",
    });
    setNewCategoryName("");
    loadCategories();
  }

  async function addTag() {
    if (!newTagName.trim()) return;
    await tagService.create({
      name: newTagName,
      color: "#e74c3c",
    });
    setNewTagName("");
    loadTags();
  }

  async function deleteCategory(id: string) {
    await categoryService.delete(id);
    loadCategories();
  }

  async function deleteTag(id: string) {
    await tagService.delete(id);
    loadTags();
  }

  async function syncConversations() {
    if (!apiKey) {
      alert("Please enter your OpenAI API key first");
      return;
    }
    setLoading(true);
    try {
      const response = await chrome.runtime.sendMessage({
        action: "fetchConversations",
        apiKey,
      });
      if (response.error) {
        alert(`Error: ${response.error}`);
      } else {
        alert(`Synced ${response.length} conversations`);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function exportData() {
    const conversations = await db.conversations.toArray();
    const categories = await db.categories.toArray();
    const tags = await db.tags.toArray();
    const settings = await db.settings.toArray();

    const data = {
      conversations,
      categories,
      tags,
      settings,
      exportDate: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chatgpt-organizer-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importData(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (data.conversations) {
        await db.conversations.bulkPut(data.conversations);
      }
      if (data.categories) {
        await db.categories.bulkPut(data.categories);
      }
      if (data.tags) {
        await db.tags.bulkPut(data.tags);
      }
      if (data.settings) {
        await db.settings.bulkPut(data.settings);
      }

      alert("Data imported successfully!");
      loadCategories();
      loadTags();
    } catch (error) {
      alert(`Error importing data: ${error.message}`);
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">ChatGPT Chat Organizer</h1>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">API Settings</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              OpenAI API Key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-gray-700 text-white rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="sk-..."
            />
          </div>
          <div className="mb-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={autoCategorizeEnabled}
                onChange={(e) => setAutoCategorizeEnabled(e.target.checked)}
                className="mr-2"
              />
              <span>Enable auto-categorization</span>
            </label>
          </div>
          <button
            onClick={saveSettings}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
          >
            Save Settings
          </button>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Sync</h2>
          <button
            onClick={syncConversations}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded mr-2"
          >
            {loading ? "Syncing..." : "Sync Conversations"}
          </button>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Backup & Restore</h2>
          <button
            onClick={exportData}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded mr-2"
          >
            Export Data
          </button>
          <label className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded cursor-pointer">
            Import Data
            <input
              type="file"
              accept=".json"
              onChange={importData}
              className="hidden"
            />
          </label>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Categories</h2>
          <div className="mb-4 flex gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 bg-gray-700 text-white rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="New category name"
            />
            <button
              onClick={addCategory}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
            >
              Add
            </button>
          </div>
          <ul className="space-y-2">
            {categories.map((cat) => (
              <li
                key={cat.id}
                className="flex items-center justify-between bg-gray-700 rounded px-4 py-2"
              >
                <span>{cat.name}</span>
                <button
                  onClick={() => deleteCategory(cat.id!)}
                  className="text-red-500 hover:text-red-600"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Tags</h2>
          <div className="mb-4 flex gap-2">
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              className="flex-1 bg-gray-700 text-white rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="New tag name"
            />
            <button
              onClick={addTag}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded"
            >
              Add
            </button>
          </div>
          <ul className="space-y-2">
            {tags.map((tag) => (
              <li
                key={tag.id}
                className="flex items-center justify-between bg-gray-700 rounded px-4 py-2"
              >
                <span>{tag.name}</span>
                <button
                  onClick={() => deleteTag(tag.id!)}
                  className="text-red-500 hover:text-red-600"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Index;
