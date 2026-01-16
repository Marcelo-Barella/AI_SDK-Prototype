import type { Plugin } from 'vite'

const templateEngineStubPlugin = (): Plugin => ({
  name: 'template-engine-stub',
  resolveId(id) {
    const templateEngines = [
      'velocityjs',
      'react-dom/server',
      'teacup/lib/express',
      'jqtpl',
      'vash',
      'twig',
      'jazz',
      'dustjs-linkedin',
      'hamljs',
      'handlebars',
      'hamlet',
      'liquor',
      'plates',
      'htmling',
      'hogan.js',
      'atpl',
      'haml-coffee',
      'whiskers',
      'ejs',
      'dot',
      'walrus',
      'mote',
      'eco',
      'underscore',
      'ect',
      'squirrelly',
      'just',
      'marko',
      'ractive',
      'slm',
      'templayed',
      'babel-core',
      'toffee',
      'mustache',
      'twing',
      'coffee-script',
      'bracket-template',
    ]
    if (templateEngines.includes(id) || templateEngines.some(pkg => id.startsWith(`${pkg}/`))) {
      return { id: 'virtual:template-engine-stub', moduleSideEffects: false }
    }
    return null
  },
  load(id) {
    if (id === 'virtual:template-engine-stub') {
      return 'export default {}; export {};'
    }
    return null
  },
})

export default defineNuxtConfig({
  devtools: { enabled: true },
  ssr: false,
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],
  devServer: {
    port: 3027
  },
  runtimeConfig: {
    openaiApiKey: process.env.OPENAI_API_KEY,
    public: {
      appPort: 3027,
      mcpComponentPort: 3028,
      mcpMemoryPort: 3029,
    },
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  nitro: {
    preset: 'node-server',
    experimental: {
      wasm: true,
    },
  },
  vite: {
    plugins: [templateEngineStubPlugin()],
    optimizeDeps: {
      include: ['sql.js'],
      exclude: [
        'velocityjs',
        'react-dom/server',
        'teacup/lib/express',
        'jqtpl',
        'vash',
        'twig',
        'jazz',
        'dustjs-linkedin',
        'hamljs',
        'handlebars',
        'hamlet',
        'liquor',
        'plates',
        'htmling',
        'hogan.js',
        'atpl',
        'haml-coffee',
        'whiskers',
        'ejs',
        'dot',
        'walrus',
        'mote',
        'eco',
        'underscore',
        'ect',
        'squirrelly',
        'just',
        'marko',
        'ractive',
        'slm',
        'templayed',
        'babel-core',
        'toffee',
        'mustache',
        'twing',
        'coffee-script',
        'bracket-template',
      ],
    },
  },
  app: {
    head: {
      title: 'AI Component Enhancer',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'AI-powered Vue component enhancement with visual previews and intelligent suggestions' },
      ],
    },
  },
  compatibilityDate: '2024-01-16',
})
