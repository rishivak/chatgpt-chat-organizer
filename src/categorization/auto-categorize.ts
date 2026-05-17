import { OpenAIClient } from "../api/openai";
import { db, type Conversation } from "../storage/db";

export async function autoCategorizeConversation(
  apiKey: string,
  conversation: Conversation
): Promise<{ category: string; project: string; tags: string[] }> {
  const client = new OpenAIClient(apiKey);
  
  try {
    const categorization = await client.categorizeConversation(conversation.messages);
    
    await db.conversations.update(conversation.id!, {
      category: categorization.category,
      project: categorization.project,
      tags: categorization.tags,
    });

    return categorization;
  } catch (error) {
    console.error("Auto-categorization failed:", error);
    throw error;
  }
}

export async function batchCategorizeConversations(
  apiKey: string,
  conversations: Conversation[]
): Promise<void> {
  for (const conversation of conversations) {
    if (!conversation.category || conversation.category === "Uncategorized") {
      try {
        await autoCategorizeConversation(apiKey, conversation);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to categorize conversation ${conversation.id}:`, error);
      }
    }
  }
}
