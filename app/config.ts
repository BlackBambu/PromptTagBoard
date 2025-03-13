// Configuration for feature flags and environment settings

// Set this to false to disable OpenAI API calls completely
// This prevents quota errors by not making any API calls
export const ENABLE_OPENAI_API = false

// Debug mode configuration
export const DEBUG_MODE = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEBUG === "true"

