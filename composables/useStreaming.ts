import { ref, onUnmounted } from 'vue'

export function useStreaming<T = any>() {
  const isConnected = ref(false)
  const error = ref<string | null>(null)
  let eventSource: EventSource | null = null

  function connect(url: string, handlers: {
    onMessage: (data: T) => void
    onError?: (error: Error) => void
    onOpen?: () => void
  }) {
    eventSource = new EventSource(url)
    
    eventSource.onopen = () => {
      isConnected.value = true
      handlers.onOpen?.()
    }

    eventSource.onmessage = (event) => {
      const parsedData = JSON.parse(event.data)
      handlers.onMessage(parsedData)
    }

    eventSource.onerror = (connectionError) => {
      isConnected.value = false
      error.value = 'Connection error'
      handlers.onError?.(connectionError as Error)
      disconnect()
    }
  }

  function disconnect() {
    if (!eventSource) return
    eventSource.close()
    eventSource = null
    isConnected.value = false
  }

  onUnmounted(disconnect)

  return {
    isConnected,
    error,
    connect,
    disconnect,
  }
}
