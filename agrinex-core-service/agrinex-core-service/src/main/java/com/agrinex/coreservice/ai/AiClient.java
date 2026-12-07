package com.agrinex.coreservice.ai;

/**
 * Abstraction over whichever LLM provider is configured (app.ai.provider),
 * so the rest of the app never depends on a specific vendor's API shape.
 */
public interface AiClient {
    String complete(String systemPrompt, String userPrompt);
}
