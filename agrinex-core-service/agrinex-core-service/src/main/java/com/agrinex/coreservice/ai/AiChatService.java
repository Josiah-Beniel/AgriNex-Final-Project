package com.agrinex.coreservice.ai;

import com.agrinex.coreservice.ai.dto.ChatRequest;
import com.agrinex.coreservice.ai.dto.ChatResponse;
import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Powers the multilingual "Voice AI" farm assistant (app.voice.jsx)
 * and the AI advisory narratives shown across the Digital Twin
 * and Risk pages.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiChatService {

    private final GroqAiClient groqAiClient;
    private final ChatMessageRepository chatMessageRepository;
    private final FarmRepository farmRepository;

    private static final Map<String, String> LANGUAGE_NAMES = Map.of(
            "ta", "Tamil",
            "en", "English",
            "hi", "Hindi",
            "te", "Telugu",
            "ml", "Malayalam",
            "kn", "Kannada"
    );

    // =========================================================
    // AI CHAT
    // =========================================================

    public ChatResponse chat(Long userId, ChatRequest req) {

        log.info("========== AI CHAT REQUEST ==========");
        log.info("User ID: {}", userId);
        log.info("Message: {}", req.message());
        log.info("Language: {}", req.language());
        log.info("Groq configured: {}", groqAiClient.isConfigured());

        String lang = req.language() == null || req.language().isBlank()
                ? "en"
                : req.language();

        Optional<Farm> farm = farmRepository.findFirstByUserId(userId);

        Long farmId = farm.map(Farm::getId).orElse(null);

        // Save user message
        saveMessage(
                userId,
                farmId,
                ChatRole.USER,
                lang,
                req.message()
        );

        // Generate AI reply
        String reply = generateReply(
                req.message(),
                lang,
                farm.orElse(null)
        );

        // Save AI response
        saveMessage(
                userId,
                farmId,
                ChatRole.AI,
                lang,
                reply
        );

        return new ChatResponse(
                reply,
                lang,
                90 + Math.random() * 8
        );
    }

    // =========================================================
    // GENERATE REPLY
    // =========================================================

    private String generateReply(
            String message,
            String langCode,
            Farm farm
    ) {

        String languageName =
                LANGUAGE_NAMES.getOrDefault(langCode, "English");

        String farmContext;

        if (farm == null) {

            farmContext =
                    "The farmer has not yet completed farm onboarding.";

        } else {

            farmContext = String.format(
                    """
                    Farm Name: %s
                    Area: %.2f acres
                    District: %s
                    State: %s
                    Primary Crop: %s
                    Soil Type: %s
                    Irrigation: %s
                    """,
                    farm.getFarmName(),
                    farm.getAreaAcres(),
                    farm.getDistrict(),
                    farm.getState(),
                    farm.getPrimaryCrop(),
                    farm.getSoilType(),
                    farm.getIrrigationType()
            );
        }

        // =====================================================
        // GROQ AI
        // =====================================================

        if (groqAiClient.isConfigured()) {

            try {

                String prompt = """
                        You are AgriNex AI.

                        You are an expert agriculture assistant helping Indian farmers.

                        VERY IMPORTANT:
                        - Reply ONLY in %s.
                        - Never mention the language.
                        - Give practical farming advice.
                        - Keep the answer between 2 and 5 sentences.
                        - Use simple language that an Indian farmer can understand.
                        - If the question is not agriculture-related, answer it normally.
                        - Do not invent farm information.

                        Farmer Details:
                        %s

                        Farmer Question:
                        %s

                        IMPORTANT:
                        Reply ONLY in %s.
                        """.formatted(
                        languageName,
                        farmContext,
                        message,
                        languageName
                );

                log.info("Sending request to Groq...");

                return groqAiClient.generate(prompt);

            } catch (Exception e) {

                log.warn(
                        "Groq AI completion failed: {}",
                        e.getMessage()
                );
            }
        }

        // =====================================================
        // FALLBACK
        // =====================================================

        log.info("Using rule-based AI fallback");

        return ruleBasedFallback(
                message,
                langCode
        );
    }

    // =========================================================
    // FALLBACK
    // =========================================================

    private String ruleBasedFallback(
            String message,
            String langCode
    ) {

        String lower = message.toLowerCase();

        if (lower.contains("crop")
                || lower.contains("பயிர்")) {

            return switch (langCode) {

                case "ta" ->
                        "இந்த சீசனில் உங்கள் வயலுக்கு நிலக்கடலை ஒரு நல்ல தேர்வாக இருக்கலாம். மண் ஈரப்பதத்தை சரியாக பராமரித்து, தேவையான நேரத்தில் நீர்ப்பாசனம் செய்யுங்கள்.";

                default ->
                        "Groundnut could be a good choice for your field this season. Maintain proper soil moisture and irrigate when required.";
            };
        }

        if (lower.contains("rain")
                || lower.contains("weather")
                || lower.contains("மழை")) {

            return switch (langCode) {

                case "ta" ->
                        "அடுத்த சில நாட்களில் மழை இருக்கலாம். உரம் இடுவதை மழைக்குப் பிறகு செய்வது நல்லது.";

                default ->
                        "Rain may occur over the next few days. Consider delaying fertilizer application until after the rain to reduce nutrient runoff.";
            };
        }

        if (lower.contains("pest")
                || lower.contains("பூச்சி")) {

            return switch (langCode) {

                case "ta" ->
                        "பயிர்களில் பூச்சி தாக்குதலுக்கான அறிகுறிகளை தொடர்ந்து கண்காணிக்கவும். இலைகளின் கீழ்ப்பகுதியையும் தண்டுகளையும் பரிசோதிக்கவும்.";

                default ->
                        "Monitor your crops regularly for signs of pest activity. Check the underside of leaves and the stems for early symptoms.";
            };
        }

        return switch (langCode) {

            case "ta" ->
                    "உங்கள் விவசாய கேள்வியை புரிந்துகொள்ள முயற்சிக்கிறேன். பயிர், நீர்ப்பாசனம், பூச்சி அல்லது வானிலை பற்றி கேட்கலாம்.";

            default ->
                    "I'm analyzing your farm context. You can ask me about crops, irrigation, pests, weather, or farm management.";
        };
    }

    // =========================================================
    // CHAT HISTORY
    // =========================================================

    public List<ChatMessage> history(Long userId) {

        return chatMessageRepository
                .findTop20ByUserIdOrderByCreatedAtDesc(userId);
    }

    // =========================================================
    // DIGITAL TWIN / RISK NARRATIVE
    // =========================================================

    public String generateNarrative(String promptContext) {

        /*
         * Temporarily disabled to avoid unnecessary AI API calls.
         *
         * Later, you can change this to:
         *
         * return groqAiClient.generate(promptContext);
         */

        return "Based on current conditions, outcomes are broadly on track — keep monitoring soil moisture and adjust irrigation gradually.";
    }

    // =========================================================
    // SAVE CHAT MESSAGE
    // =========================================================

    private void saveMessage(
            Long userId,
            Long farmId,
            ChatRole role,
            String lang,
            String text
    ) {

        chatMessageRepository.save(
                ChatMessage.builder()
                        .userId(userId)
                        .farmId(farmId)
                        .role(role)
                        .language(lang)
                        .message(text)
                        .createdAt(Instant.now())
                        .build()
        );
    }
}