import type { PlasmoCSConfig } from "plasmo";
import { useState, useEffect } from "react";
import { db, type Conversation } from "../storage/db";
import { categoryService } from "../storage/categories";
import type { Category } from "../storage/db";
import CategorizeModal from "../components/CategorizeModal";
import "../style.css";

export const config: PlasmoCSConfig = {
  matches: ["https://chat.openai.com/*"],
  run_at: "document_end",
};

function ChatGPTSidebar() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [showCategorizeModal, setShowCategorizeModal] = useState(false);

  useEffect(() => {
    loadConversations();
    loadCategories();
    loadApiKey();
    
    if (apiKey) {
      autoFetchConversations();
    }
  }, []);

  async function loadApiKey() {
    const settings = await db.settings.toArray();
    if (settings.length > 0) {
      setApiKey(settings[0].apiKey);
    }
  }

  async function autoFetchConversations() {
    try {
      const response = await chrome.runtime.sendMessage({
        action: "fetchConversations",
        apiKey,
      });
      if (response.error) {
        console.error("Auto-fetch error:", response.error);
      } else {
        await loadConversations();
      }
    } catch (error) {
      console.error("Auto-fetch error:", error);
    }
  }

  async function loadConversations() {
    const convs = await db.conversations.toArray();
    setConversations(convs);
  }

  async function loadCategories() {
    const cats = await categoryService.getAll();
    setCategories(cats);
  }

  function toggleCategory(categoryId: string) {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  }

  function getConversationsByCategory(categoryName: string) {
    return conversations.filter((conv) => conv.category === categoryName);
  }

  function openConversation(conversationId: string) {
    window.location.href = `https://chat.openai.com/c/${conversationId}`;
  }

  function openCategorizeModal(conversation: Conversation) {
    setSelectedConversation(conversation);
    setShowCategorizeModal(true);
  }

  function closeCategorizeModal() {
    setShowCategorizeModal(false);
    setSelectedConversation(null);
  }

  function handleCategorizeSave() {
    loadConversations();
  }

  const filteredConversations = conversations.filter(
    (conv) =>
      conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  return (
    <div className="w-64 bg-[#202123] h-screen overflow-y-auto text-white">
      <div className="p-4">
        <input
          type="text"
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[#343541] text-white rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="px-4 pb-4">
        <button
          onClick={async () => {
            if (!apiKey) {
              alert("Please set your API key in options");
              return;
            }
            try {
              const response = await chrome.runtime.sendMessage({
                action: "fetchConversations",
                apiKey,
              });
              if (response.error) {
                alert(`Error: ${response.error}`);
              } else {
                alert(`Synced ${response.length} conversations`);
                loadConversations();
              }
            } catch (error) {
              alert(`Error: ${error.message}`);
            }
          }}
          className="w-full bg-[#343541] hover:bg-[#444654] px-3 py-2 rounded text-sm"
        >
          Sync Conversations
        </button>
      </div>

      <div className="px-2">
        {categories.map((category) => {
          const categoryConversations = getConversationsByCategory(
            category.name
          );
          const isExpanded = expandedCategories.has(category.id!);

          return (
            <div key={category.id} className="mb-2">
              <button
                onClick={() => toggleCategory(category.id!)}
                className="w-full flex items-center justify-between px-2 py-1 hover:bg-[#343541] rounded text-sm"
              >
                <span className="flex items-center gap-2">
                  <span className="text-gray-400">
                    {isExpanded ? "▼" : "▶"}
                  </span>
                  <span>{category.name}</span>
                </span>
                <span className="text-gray-400 text-xs">
                  {categoryConversations.length}
                </span>
              </button>

              {isExpanded && (
                <div className="ml-4 mt-1">
                  {categoryConversations
                    .filter(
                      (conv) =>
                        !searchQuery ||
                        conv.title
                          .toLowerCase()
                          .includes(searchQuery.toLowerCase()) ||
                        conv.tags.some((tag) =>
                          tag.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                    )
                    .map((conv) => (
                      <div key={conv.id} className="flex items-center gap-1">
                        <button
                          onClick={() => openConversation(conv.conversationId)}
                          className="flex-1 text-left px-2 py-1 hover:bg-[#343541] rounded text-sm text-gray-300 hover:text-white truncate"
                        >
                          {conv.title}
                        </button>
                        <button
                          onClick={() => openCategorizeModal(conv)}
                          className="px-1 py-1 hover:bg-[#343541] rounded text-xs text-gray-400 hover:text-white"
                          title="Categorize"
                        >
                          🏷️
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          );
        })}

        <div className="mt-4 pt-4 border-t border-gray-700">
          <button
            onClick={() => chrome.runtime.openOptionsPage()}
            className="w-full flex items-center gap-2 px-2 py-1 hover:bg-[#343541] rounded text-sm text-gray-400 hover:text-white"
          >
            <span>⚙️</span>
            <span>Settings</span>
          </button>
        </div>
      </div>

      {showCategorizeModal && selectedConversation && (
        <CategorizeModal
          conversation={selectedConversation}
          onClose={closeCategorizeModal}
          onSave={handleCategorizeSave}
        />
      )}
    </div>
  );
}

export default ChatGPTSidebar;
