# AI Component Enhancer

AI-powered Vue 3 component enhancement system with visual previews and intelligent suggestions using Vercel AI SDK v5 and Model Context Protocol.

## Features

- **Component Analysis**: Parse and analyze Vue 3 SFCs using @vue/compiler-sfc
- **AI Enhancement**: Generate 3 enhancement variations (performance, accessibility, quality)
- **Visual Previews**: Render components with Puppeteer for visual comparison
- **Smart Memory**: SQLite-based persistent memory that learns from your preferences
- **MCP Architecture**: Two MCP servers with 5 tools for extensibility
- **Streaming UI**: Real-time SSE streaming with progress indicators

## Technology Stack

- **Framework**: Nuxt 3.14.0 + Vue 3.5.0 (Composition API)
- **AI**: Vercel AI SDK v5 with OpenAI GPT-4
- **Architecture**: Model Context Protocol (MCP)
- **Database**: SQLite with better-sqlite3
- **Browser**: Puppeteer v24+ for visual previews
- **Language**: TypeScript 5.6+ strict mode
- **Styling**: Tailwind CSS

## Prerequisites

- Node.js 20.x or higher
- npm or pnpm
- OpenAI API key
- 4GB RAM minimum
- Chromium-compatible OS (Windows/macOS/Linux)

## Quick Start

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Configure Environment

\`\`\`bash
cp .env.example .env
\`\`\`

Edit `.env` and add your OpenAI API key:

\`\`\`bash
OPENAI_API_KEY=sk-your-api-key-here
\`\`\`

### 3. Initialize Database

\`\`\`bash
npm run db:init
\`\`\`

### 4. Start Development Server

\`\`\`bash
npm run dev
\`\`\`

Visit http://localhost:3027

## Port Configuration

| Service | Port | Purpose |
|---------|------|---------|
| Main App | 3027 | Nuxt application UI |
| Component Analyzer MCP | 3028 | Component analysis tools |
| Memory Persistence MCP | 3029 | Memory storage tools |

## Usage

### Basic Workflow

1. **Paste Component**: Copy your Vue 3 SFC into the input textarea
2. **Enhance**: Click "Enhance Component" button
3. **Review**: View 3 AI-generated variations with visual previews
4. **Select**: Click on a variation card to select it
5. **Apply**: Click "Apply Enhancement" to store and use the enhancement

### Example Component

\`\`\`vue
<template>
  <button @click="count++">
    Count: {{ count }}
  </button>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
</script>
\`\`\`

## API Endpoints

### POST `/api/ai/enhance`

Generate 3 enhancement variations with SSE streaming.

**Request:**
\`\`\`json
{
  "componentCode": "string (10-100000 chars)",
  "componentName": "string (optional)",
  "componentPath": "string (optional)",
  "enhancementTypes": ["performance", "accessibility", "quality"]
}
\`\`\`

**Response:** SSE stream with events:
- `analysis_start`
- `analysis_complete`
- `variation_start`
- `variation_chunk`
- `variation_complete`
- `preview_complete`
- `complete`
- `error`

### POST `/api/ai/preview`

Generate visual preview for a component.

**Request:**
\`\`\`json
{
  "componentCode": "string",
  "componentName": "PreviewComponent",
  "viewport": {
    "width": 1280,
    "height": 800,
    "deviceScaleFactor": 2
  },
  "waitTime": 500
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "screenshot": "data:image/png;base64,...",
  "metadata": {
    "renderTime": 1234,
    "imageSize": 56789,
    "dimensions": { "width": 1280, "height": 800 }
  }
}
\`\`\`

### POST `/api/ai/apply`

Apply selected enhancement and store in memory.

**Request:**
\`\`\`json
{
  "enhancementId": "string",
  "originalCode": "string",
  "enhancedCode": "string",
  "enhancementType": "performance|accessibility|quality",
  "explanation": "string",
  "impact": "high|medium|low",
  "complexity": "simple|moderate|complex"
}
\`\`\`

## MCP Servers

### Component Analyzer (Port 3028)

**Tools:**
- `analyze_component`: Parse and analyze Vue SFC structure
- `transform_component`: Apply AST-level transformations

**Resources:**
- `component://templates/base`: Component templates

### Memory Persistence (Port 3029)

**Tools:**
- `store_enhancement`: Store applied enhancements
- `retrieve_memory`: Retrieve relevant memories
- `update_preferences`: Update user preferences

**Resources:**
- `memory://preferences/user`: User preference statistics

## Database Schema

### Tables

- **enhancements**: Stores enhancement history with full context
- **user_preferences**: Tracks user behavior patterns
- **enhancement_history**: Logs all enhancement requests
- **schema_version**: Schema versioning for migrations

### Retention Policy

- Maximum 1000 entries
- 30-day retention
- Frequently accessed entries kept longer
- Automatic pruning on startup

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server (port 3027) |
| `npm run build` | Build for production |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix linting issues |
| `npm run format` | Format code with Prettier |
| `npm run type-check` | Run TypeScript type checking |
| `npm run db:init` | Initialize database |
| `npm run db:migrate` | Run database migrations |

## Project Structure

\`\`\`
ai_vercel/
├── server/
│   ├── api/
│   │   ├── ai/              # AI endpoints (enhance, preview, apply)
│   │   └── mcp/             # MCP transport handlers
│   ├── mcp/
│   │   └── servers/         # MCP server implementations
│   └── utils/               # Server utilities (parsers, memory, AI)
├── composables/             # Vue composables (4 total)
├── components/              # UI components (7 total)
├── pages/                   # Nuxt pages (index.vue)
├── stores/                  # Pinia stores (enhancement state)
├── types/                   # TypeScript type definitions
├── data/                    # SQLite database
├── scripts/                 # Utility scripts
└── assets/css/              # Tailwind CSS
\`\`\`

## Development Guidelines

### Code Style

- Vue 3 Composition API with `<script setup>`
- TypeScript strict mode
- ESLint + Prettier enforced
- No console.log in production
- Portuguese comments, English code

### Best Practices

- Use auto-imported composables (no manual imports)
- Use `$fetch` with interceptor hooks for API calls
- Use Tailwind `@apply` for long class names
- Validate all inputs with Zod schemas
- Implement proper error handling

## Performance Benchmarks

| Metric | Target | Maximum |
|--------|--------|---------|
| Component parsing | <1s | 2s |
| Enhancement generation | <10s | 15s |
| Preview generation | <5s | 10s |
| Memory retrieval | <50ms | 100ms |
| Page load | <2s | 3s |

## Troubleshooting

### Database Issues

**Problem**: Database not found
\`\`\`bash
# Solution: Initialize database
npm run db:init
\`\`\`

**Problem**: Database locked
\`\`\`bash
# Solution: Close all connections and restart
rm data/memory.db-shm data/memory.db-wal
npm run db:init
\`\`\`

### Preview Generation Issues

**Problem**: Puppeteer fails to launch
\`\`\`bash
# Solution: Install Chromium dependencies (Linux)
sudo apt-get install -y chromium-browser
\`\`\`

**Problem**: Preview timeout
- Check component code for infinite loops
- Reduce component complexity
- Check network requests in component

### AI Generation Issues

**Problem**: "OPENAI_API_KEY not set"
\`\`\`bash
# Solution: Check .env file
cat .env | grep OPENAI_API_KEY
\`\`\`

**Problem**: Rate limit exceeded
- Wait 60 seconds between requests
- Upgrade OpenAI API tier

## Contributing

This is an MVP project. Contributions welcome for:
- Additional enhancement types
- Better diff visualization
- Performance optimizations
- Test coverage
- Documentation improvements

## License

MIT

## Support

For issues, check:
1. `.cursor/docs/API.md` - API documentation
2. `.cursor/docs/TROUBLESHOOTING.md` - Detailed troubleshooting
3. GitHub Issues (if applicable)

---

**Version**: 1.0.0  
**Last Updated**: 2026-01-16
