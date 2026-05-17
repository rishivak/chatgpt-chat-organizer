import { OpenAIClient } from "./api/openai";

chrome.runtime.onInstalled.addListener(() => {
  console.log("ChatGPT Chat Organizer extension installed");
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "fetchConversations") {
    const client = new OpenAIClient(request.apiKey);
    client
      .fetchConversations()
      .then(sendResponse)
      .catch((error) => sendResponse({ error: error.message }));
    return true;
  }

  if (request.action === "categorizeConversation") {
    const client = new OpenAIClient(request.apiKey);
    client
      .categorizeConversation(request.messages)
      .then(sendResponse)
      .catch((error) => sendResponse({ error: error.message }));
    return true;
  }
});
