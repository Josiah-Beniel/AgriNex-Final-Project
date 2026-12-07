package com.agrinex.coreservice.ai;

import com.agrinex.coreservice.ai.dto.ChatRequest;
import com.agrinex.coreservice.ai.dto.ChatResponse;
import com.agrinex.coreservice.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChatController {

    private final AiChatService aiChatService;

    /**
     * AI Chat
     *
     * POST /api/ai/chat
     */
    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(
            @Valid @RequestBody ChatRequest request,
            Authentication authentication
    ) {

        UserPrincipal principal =
                (UserPrincipal) authentication.getPrincipal();

        Long userId = principal.getId();

        ChatResponse response =
                aiChatService.chat(userId, request);

        return ResponseEntity.ok(response);
    }

    /**
     * Chat History
     *
     * GET /api/ai/chat/history
     */
    @GetMapping("/chat/history")
    public ResponseEntity<?> history(
            Authentication authentication
    ) {

        UserPrincipal principal =
                (UserPrincipal) authentication.getPrincipal();

        Long userId = principal.getId();

        return ResponseEntity.ok(
                aiChatService.history(userId)
        );
    }
}