/**
 * A utility class for handling AI-generated content streams
 */
export class ContentStream {
  private chunks: string[] = [];
  private lastFlushTime: number = 0;
  private flushInterval: number = 500; // ms
  private handlers: Array<(chunk: string) => void> = [];
  private errorHandlers: Array<(error: Error) => void> = [];

  constructor(options?: { flushInterval?: number }) {
    this.flushInterval = options?.flushInterval || 500;
    this.lastFlushTime = Date.now();
  }

  /**
   * Add a chunk to the stream
   * Will automatically flush on double newlines or after flushInterval ms
   */
  addChunk(chunk: string): void {
    if (!chunk) return; // Skip empty chunks
    
    try {
      this.chunks.push(chunk);
      
      // Check if we should flush based on content or time
      const shouldFlushContent = chunk.includes('\n\n');
      const shouldFlushTime = (Date.now() - this.lastFlushTime) >= this.flushInterval;
      
      if (shouldFlushContent || shouldFlushTime) {
        this.flush();
      }
    } catch (error) {
      console.error("[ContentStream] Error in addChunk:", error);
      this.notifyErrorHandlers(error instanceof Error ? error : new Error(String(error)));
    }
  }
  
  /**
   * Manually flush the stream
   */
  flush(): void {
    if (this.chunks.length === 0) return;
    
    try {
      const content = this.chunks.join('');
      this.chunks = [];
      this.lastFlushTime = Date.now();
      
      // Notify all handlers
      this.handlers.forEach(handler => {
        try {
          handler(content);
        } catch (handlerError) {
          console.error("[ContentStream] Handler error:", handlerError);
        }
      });
    } catch (error) {
      console.error("[ContentStream] Error in flush:", error);
      this.notifyErrorHandlers(error instanceof Error ? error : new Error(String(error)));
    }
  }
  
  /**
   * Register a handler for chunks
   */
  onChunk(handler: (chunk: string) => void): () => void {
    if (typeof handler !== 'function') {
      console.warn("[ContentStream] Invalid handler provided to onChunk");
      return () => {}; // Return empty unsubscribe function
    }
    
    this.handlers.push(handler);
    
    // Return unsubscribe function
    return () => {
      this.handlers = this.handlers.filter(h => h !== handler);
    };
  }
  
  /**
   * Register an error handler
   */
  onError(handler: (error: Error) => void): () => void {
    if (typeof handler !== 'function') {
      console.warn("[ContentStream] Invalid error handler provided");
      return () => {}; // Return empty unsubscribe function
    }
    
    this.errorHandlers.push(handler);
    
    // Return unsubscribe function
    return () => {
      this.errorHandlers = this.errorHandlers.filter(h => h !== handler);
    };
  }
  
  /**
   * Notify all error handlers
   */
  private notifyErrorHandlers(error: Error): void {
    this.errorHandlers.forEach(handler => {
      try {
        handler(error);
      } catch (handlerError) {
        console.error("[ContentStream] Error handler error:", handlerError);
      }
    });
  }
  
  /**
   * Clear all data and handlers
   */
  reset(): void {
    this.chunks = [];
    this.handlers = [];
    this.errorHandlers = [];
    this.lastFlushTime = Date.now();
  }
  
  /**
   * End the stream, flushing any remaining content
   */
  end(): void {
    try {
      this.flush();
    } catch (error) {
      console.error("[ContentStream] Error in end:", error);
    }
  }
} 