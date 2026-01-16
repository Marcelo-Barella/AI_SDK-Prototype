export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Content-Type', 'text/event-stream')
  setResponseHeader(event, 'Cache-Control', 'no-cache')
  setResponseHeader(event, 'Connection', 'keep-alive')

  const sendEvent = (eventData: any) => {
    event.node.res.write(`data: ${JSON.stringify(eventData)}\n\n`)
  }

  sendEvent({ type: 'connected', timestamp: Date.now() })

  const heartbeatInterval = setInterval(() => {
    sendEvent({ type: 'heartbeat', timestamp: Date.now() })
  }, 5000)

  event.node.req.on('close', () => {
    clearInterval(heartbeatInterval)
  })
})
