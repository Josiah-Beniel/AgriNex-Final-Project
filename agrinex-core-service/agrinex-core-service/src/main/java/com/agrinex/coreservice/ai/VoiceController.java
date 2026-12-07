package com.agrinex.coreservice.ai;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.ai.dto.ChatRequest;
import com.agrinex.coreservice.ai.dto.ChatResponse;
import com.agrinex.coreservice.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class VoiceController {

    private final AiChatService aiChatService;

    @PostMapping("/chat")
    public ApiResponse<ChatResponse> chat(@AuthenticationPrincipal UserPrincipal principal,
                                           @Valid @RequestBody ChatRequest req) {
        return ApiResponse.ok(aiChatService.chat(principal.getId(), req));
    }

    @GetMapping("/chat/history")
    public ApiResponse<List<ChatMessage>> history(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(aiChatService.history(principal.getId()));
    }
}
