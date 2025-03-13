type LogLevel = "debug" | "info" | "warn" | "error"

// Enable or disable logging based on environment
const isLoggingEnabled = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEBUG === "true"

class Logger {
  private context: string

  constructor(context: string) {
    this.context = context
  }

  private log(level: LogLevel, message: string, ...args: any[]) {
    if (!isLoggingEnabled) return

    const timestamp = new Date().toISOString()
    const prefix = `[${timestamp}] [${level.toUpperCase()}] [${this.context}]:`

    switch (level) {
      case "debug":
        console.debug(prefix, message, ...args)
        break
      case "info":
        console.info(prefix, message, ...args)
        break
      case "warn":
        console.warn(prefix, message, ...args)
        break
      case "error":
        console.error(prefix, message, ...args)
        break
    }
  }

  debug(message: string, ...args: any[]) {
    this.log("debug", message, ...args)
  }

  info(message: string, ...args: any[]) {
    this.log("info", message, ...args)
  }

  warn(message: string, ...args: any[]) {
    this.log("warn", message, ...args)
  }

  error(message: string, ...args: any[]) {
    this.log("error", message, ...args)
  }
}

export function createLogger(context: string) {
  return new Logger(context)
}

