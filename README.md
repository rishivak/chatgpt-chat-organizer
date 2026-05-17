# ChatGPT Chat Organizer

A browser extension that organizes ChatGPT conversations into folder structures by topic, project, and custom tags, with LLM-based auto-categorization using GPT-3.5-turbo.

## Features

- **Auto-categorization**: Uses GPT-3.5-turbo to automatically categorize conversations by topic, project, and tags
- **Folder structure**: Organizes conversations in a hierarchical folder view
- **Full-text search**: Search across conversation titles and tags
- **Manual categorization**: Override auto-categorization with manual category/tag assignment
- **Resume conversations**: Click to open and resume any conversation directly
- **Backup & restore**: Export/import all data for backup
- **Cross-browser**: Supports Chrome, Firefox, and Edge

## Installation

### Development Build

```bash
npm run dev
```

Load the unpacked extension from `build/chrome-mv3-dev` in your browser's extension settings.

### Production Build

```bash
npm run build
```

The production build will be in `build/chrome-mv3-prod`.

## Usage

1. **Set up API Key**: Open the extension settings and enter your OpenAI API key
2. **Sync Conversations**: Click "Sync Conversations" to fetch your ChatGPT conversation history
3. **Auto-categorize**: Conversations are automatically categorized using GPT-3.5-turbo
4. **Navigate**: Browse conversations by category in the sidebar
5. **Search**: Use the search bar to find conversations by title or tags
6. **Manual Categorize**: Click the 🏷️ icon on any conversation to manually edit its category, project, and tags
7. **Resume**: Click any conversation to open and resume it in ChatGPT
8. **Backup**: Use Export/Import in settings to backup and restore your data

## Project Structure

```
src/
├── background.ts          # Service worker for API calls
├── contents/
│   └── chatgpt-sidebar.tsx  # Content script for sidebar injection
├── options/
│   └── index.tsx          # Options page for configuration
├── storage/
│   ├── db.ts              # IndexedDB setup with Dexie
│   └── categories.ts      # Category/tag management
├── api/
│   └── openai.ts          # OpenAI API client
├── categorization/
│   └── auto-categorize.ts # LLM-based categorization
└── components/
    └── CategorizeModal.tsx # Manual categorization modal
```

## Tech Stack

- **Framework**: Plasmo (React-based extension framework)
- **UI**: React with TailwindCSS
- **Storage**: IndexedDB via Dexie.js
- **API**: OpenAI API (GPT-3.5-turbo)
- **Browsers**: Chrome, Firefox, Edge (manifest v3)

## Privacy

- All data stored locally in your browser (IndexedDB)
- API key never sent to external servers except OpenAI
- Clear option to delete all data in settings
- Export feature for data portability

## Cost Considerations

Auto-categorization uses GPT-3.5-turbo (~$0.002/1K tokens). Categorization results are cached to minimize API calls and costs.
