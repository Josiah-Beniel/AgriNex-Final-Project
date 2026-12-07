
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
    Mic,
    MicOff,
    Languages,
    Sparkles,
    Send,
} from "lucide-react";

export const Route = createFileRoute("/app/voice")({
    head: () => ({
        meta: [{ title: "Voice AI · AgriNex AI" }],
    }),
    component: VoicePage,
});

const langs = [
    { code: "ta", label: "தமிழ்" },
    { code: "en", label: "English" },
    { code: "hi", label: "हिंदी" },
    { code: "te", label: "తెలుగు" },
    { code: "ml", label: "മലയാളം" },
    { code: "kn", label: "ಕನ್ನಡ" },
];

const initial = [
    {
        role: "user",
        text: "இந்த சீசனில் என்ன பயிர் போடலாம்?",
    },
    {
        role: "ai",
        text: "உங்கள் தஞ்சாவூர் வயலுக்கு இந்த சீசனில் நிலக்கடலை சிறந்த தேர்வாக இருக்கும்.",
    },
];

function VoicePage() {
    const [lang, setLang] = useState("ta");
    const [listening, setListening] = useState(false);
    const [msgs, setMsgs] = useState(initial);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [transcribing, setTranscribing] = useState(false);

    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const streamRef = useRef(null);

    // =========================================================
    // TOKEN
    // =========================================================

    const getToken = () => {
        return (
            localStorage.getItem("agrinex_access_token") ||
            localStorage.getItem("accessToken") ||
            localStorage.getItem("token")
        );
    };

    // =========================================================
    // AI CHAT
    // =========================================================

    const send = async (text) => {
        if (!text.trim() || loading) {
            return;
        }

        const userMessage = text.trim();

        setMsgs((messages) => [
            ...messages,
            {
                role: "user",
                text: userMessage,
            },
        ]);

        setInput("");
        setLoading(true);

        try {
            const token = getToken();

            if (!token) {
                throw new Error("No authentication token found.");
            }

            const response = await fetch(
                "http://localhost:8080/api/ai/chat",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        message: userMessage,
                        language: lang,
                    }),
                }
            );

            if (!response.ok) {
                const errorText = await response.text();

                throw new Error(
                    `AI API failed with status ${response.status}: ${errorText}`
                );
            }

            const data = await response.json();

            console.log("AI CHAT RESPONSE:", data);

            setMsgs((messages) => [
                ...messages,
                {
                    role: "ai",
                    text:
                        data.reply ||
                        data.data?.reply ||
                        "Sorry, I couldn't generate a response.",
                    confidence:
                        data.confidencePct ||
                        data.data?.confidencePct,
                },
            ]);
        } catch (error) {
            console.error("AI Chat Error:", error);

            setMsgs((messages) => [
                ...messages,
                {
                    role: "ai",
                    text:
                        lang === "ta"
                            ? "மன்னிக்கவும். AI சேவையுடன் இணைக்க முடியவில்லை."
                            : "Sorry, I couldn't connect to the AI service.",
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // START RECORDING
    // =========================================================

    const startRecording = async () => {
        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                alert("Your browser does not support microphone recording.");
                return;
            }

            const stream =
                await navigator.mediaDevices.getUserMedia({
                    audio: true,
                });

            streamRef.current = stream;

            audioChunksRef.current = [];

            const recorder = new MediaRecorder(stream);

            mediaRecorderRef.current = recorder;

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            recorder.onstop = async () => {
                const audioBlob = new Blob(
                    audioChunksRef.current,
                    {
                        type: recorder.mimeType || "audio/webm",
                    }
                );

                stream.getTracks().forEach((track) => {
                    track.stop();
                });

                streamRef.current = null;

                await transcribeAudio(audioBlob);
            };

            recorder.start();

            setListening(true);

            console.log("VOICE RECORDING STARTED");
        } catch (error) {
            console.error(
                "Microphone access error:",
                error
            );

            alert(
                "Microphone permission was denied or unavailable."
            );
        }
    };

    // =========================================================
    // STOP RECORDING
    // =========================================================

    const stopRecording = () => {
        const recorder = mediaRecorderRef.current;

        if (
            recorder &&
            recorder.state !== "inactive"
        ) {
            recorder.stop();
        }

        setListening(false);

        console.log("VOICE RECORDING STOPPED");
    };

    // =========================================================
    // TRANSCRIBE AUDIO
    // =========================================================

    const transcribeAudio = async (audioBlob) => {
        if (!audioBlob || audioBlob.size === 0) {
            console.error("Audio blob is empty.");
            return;
        }

        setTranscribing(true);

        try {
            console.log(
                "Sending audio to Whisper:",
                audioBlob.size,
                "bytes"
            );

            const formData = new FormData();

            /*
             * Your backend expects:
             *
             * file=<audio file>
             */

            formData.append(
                "file",
                audioBlob,
                "voice.webm"
            );

            const response = await fetch(
                "http://localhost:8080/api/voice/transcribe",
                {
                    method: "POST",
                    body: formData,
                }
            );

            if (!response.ok) {
                const errorText = await response.text();

                throw new Error(
                    `Whisper API failed with status ${response.status}: ${errorText}`
                );
            }

            const data = await response.json();

            console.log(
                "WHISPER RESPONSE:",
                data
            );

            const transcript =
                data.text?.trim();

            if (!transcript) {
                throw new Error(
                    "Whisper returned an empty transcript."
                );
            }

            /*
             * Put the transcript into the input box first.
             *
             * This lets the user see exactly what Whisper heard.
             */

            setInput(transcript);

            /*
             * Automatically send transcript to AI.
             */

            await send(transcript);

        } catch (error) {
            console.error(
                "Voice transcription error:",
                error
            );

            setMsgs((messages) => [
                ...messages,
                {
                    role: "ai",
                    text:
                        lang === "ta"
                            ? "மன்னிக்கவும். உங்கள் குரலை புரிந்துகொள்ள முடியவில்லை."
                            : "Sorry, I couldn't understand the voice input.",
                },
            ]);
        } finally {
            setTranscribing(false);
        }
    };

    // =========================================================
    // MIC BUTTON
    // =========================================================

    const handleMicClick = () => {
        if (loading || transcribing) {
            return;
        }

        if (listening) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    // =========================================================
    // UI
    // =========================================================

    return (
        <div className="grid h-[calc(100dvh-7rem)] gap-6 lg:grid-cols-[1fr_360px]">

            {/* ================= CHAT ================= */}

            <div className="flex flex-col rounded-3xl glass-strong">

                {/* Header */}

                <div className="flex items-center justify-between border-b border-border/60 p-5">

                    <div>
                        <div className="font-display text-lg font-semibold">
                            AgriNex Assistant
                        </div>

                        <div className="text-xs text-muted-foreground">
                            Multilingual · context-aware · always on
                        </div>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs text-primary">

                        <Sparkles className="h-3 w-3" />

                        {transcribing
                            ? "Transcribing..."
                            : loading
                            ? "Thinking..."
                            : listening
                            ? "Listening..."
                            : "Online"}

                    </div>

                </div>

                {/* Messages */}

                <div className="flex-1 space-y-4 overflow-y-auto p-5">

                    {msgs.map((message, index) => (

                        <motion.div
                            key={index}
                            initial={{
                                opacity: 0,
                                y: 8,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            className={`flex ${
                                message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >

                            <div
                                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                    message.role === "user"
                                        ? "bg-primary text-primary-foreground"
                                        : "glass border border-border"
                                }`}
                            >

                                <div>
                                    {message.text}
                                </div>

                                {message.role === "ai" &&
                                    message.confidence != null && (

                                        <div className="mt-2 text-xs opacity-70">

                                            Confidence:{" "}

                                            {Number(
                                                message.confidence
                                            ).toFixed(1)}

                                            %

                                        </div>
                                    )}

                            </div>

                        </motion.div>

                    ))}

                    {/* Loading */}

                    {(loading || transcribing) && (

                        <motion.div
                            initial={{
                                opacity: 0,
                                y: 8,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            className="flex justify-start"
                        >

                            <div className="glass rounded-2xl border border-border px-4 py-3 text-sm">

                                <span className="animate-pulse">

                                    {transcribing
                                        ? "Converting your voice to text..."
                                        : "Analyzing your farm context..."}

                                </span>

                            </div>

                        </motion.div>
                    )}

                </div>

                {/* Voice Controls */}

                <div className="flex flex-col items-center gap-3 border-t border-border/60 p-6">

                    {/* MIC */}

                    <button
                        onClick={handleMicClick}
                        disabled={
                            loading ||
                            transcribing
                        }
                        aria-label={
                            listening
                                ? "Stop recording"
                                : "Start recording"
                        }
                        className={`group relative grid h-20 w-20 place-items-center rounded-full text-primary-foreground transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                            listening
                                ? "bg-danger shadow-elegant"
                                : "bg-gradient-to-br from-primary to-primary-glow shadow-elegant"
                        }`}
                    >

                        {listening ? (
                            <MicOff className="h-7 w-7" />
                        ) : (
                            <Mic className="h-7 w-7" />
                        )}

                        <span
                            className={`absolute inset-0 rounded-full ring-2 ring-primary/40 ${
                                listening
                                    ? "animate-ping"
                                    : ""
                            }`}
                        />

                    </button>

                    {/* STATUS */}

                    <div className="text-xs text-muted-foreground">

                        {listening
                            ? "Speak now... click again to stop"
                            : transcribing
                            ? "Processing your voice..."
                            : "Click the microphone to speak"}

                    </div>

                    {/* WAVEFORM */}

                    <div className="flex h-10 items-end gap-1">

                        {Array.from({
                            length: 36,
                        }).map((_, index) => {

                            const height =
                                listening
                                    ? 8 +
                                      Math.abs(
                                          Math.sin(
                                              index *
                                                  0.6
                                          )
                                      ) *
                                          28
                                    : 6 +
                                      (index %
                                          5) *
                                          3;

                            return (
                                <div
                                    key={index}
                                    className="w-1 rounded-full bg-primary/70 transition-all"
                                    style={{
                                        height,
                                    }}
                                />
                            );
                        })}

                    </div>

                    {/* INPUT */}

                    <form
                        className="flex w-full max-w-2xl items-center gap-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            send(input);
                        }}
                    >

                        <input
                            value={input}
                            onChange={(event) =>
                                setInput(
                                    event.target.value
                                )
                            }
                            disabled={
                                loading ||
                                transcribing
                            }
                            placeholder={
                                lang === "ta"
                                    ? "உங்கள் கேள்வியை தட்டச்சு செய்யவும்…"
                                    : "Ask anything about your farm…"
                            }
                            className="h-11 flex-1 rounded-2xl border border-border bg-card/60 px-4 text-sm outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
                        />

                        <button
                            type="submit"
                            disabled={
                                loading ||
                                transcribing ||
                                !input.trim()
                            }
                            className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Send"
                        >

                            <Send className="h-4 w-4" />

                        </button>

                    </form>

                </div>
            </div>

            {/* ================= SIDEBAR ================= */}

            <aside className="space-y-4">

                {/* Language */}

                <div className="rounded-2xl glass p-5">

                    <div className="flex items-center gap-2 text-sm font-semibold">

                        <Languages className="h-4 w-4 text-primary" />

                        Language

                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">

                        {langs.map((language) => (

                            <button
                                key={language.code}
                                onClick={() =>
                                    setLang(
                                        language.code
                                    )
                                }
                                className={`rounded-xl border px-3 py-2 text-sm transition-colors ${
                                    lang ===
                                    language.code
                                        ? "border-primary/50 bg-primary/15 text-primary"
                                        : "border-border bg-card/40 hover:bg-accent"
                                }`}
                            >

                                {language.label}

                            </button>

                        ))}

                    </div>

                </div>

                {/* Suggested Prompts */}

                <div className="rounded-2xl glass p-5">

                    <div className="text-sm font-semibold">
                        Suggested prompts
                    </div>

                    <ul className="mt-3 space-y-2 text-sm">

                        {[
                            "What crop should I plant this season?",
                            "When should I irrigate next?",
                            "Why did my yield drop last week?",
                            "How do I prevent leaf curl in cotton?",
                        ].map((prompt) => (

                            <li key={prompt}>

                                <button
                                    onClick={() =>
                                        send(prompt)
                                    }
                                    disabled={
                                        loading ||
                                        transcribing
                                    }
                                    className="w-full rounded-xl border border-border bg-card/40 px-3 py-2 text-left text-sm hover:bg-accent disabled:opacity-50"
                                >

                                    {prompt}

                                </button>

                            </li>

                        ))}

                    </ul>

                </div>

            </aside>

        </div>
    );
}

