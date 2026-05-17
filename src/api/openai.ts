export class OpenAIClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async fetchConversations(): Promise<any[]> {
    const response = await fetch("https://api.openai.com/v1/threads", {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch conversations: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  }

  async fetchConversationDetails(conversationId: string): Promise<any> {
    const response = await fetch(
      `https://api.openai.com/v1/threads/${conversationId}`,
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch conversation details: ${response.statusText}`);
    }

    return await response.json();
  }

  async categorizeConversation(messages: any[]): Promise<{
    category: string;
    project: string;
    tags: string[];
  }> {
    const conversationText = messages
      .map((msg) => `${msg.role}: ${msg.content}`)
      .join("\n");

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: `You are a helpful assistant that categorizes ChatGPT conversations. Analyze the conversation and provide a categorization in JSON format with the following structure:
{
  "category": "main category (e.g., Programming, Writing, Research, Personal)",
  "project": "project name if applicable, otherwise 'General'",
  "tags": ["tag1", "tag2", "tag3"]
}

Categories should be broad but specific enough to be useful. Tags should be specific keywords or topics mentioned in the conversation.`,
            },
            {
              role: "user",
              content: `Categorize this conversation:\n\n${conversationText}`,
            },
          ],
          temperature: 0.3,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to categorize: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
      return JSON.parse(content);
    } catch (error) {
      throw new Error("Failed to parse categorization response");
    }
  }
}
