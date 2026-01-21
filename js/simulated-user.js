import { state } from './state.js';
import { elements } from './dom.js';
import { appendMessage, showTyping } from './utils.js';
import { containsBlockedPhrase } from '../blockedphrases.js';
import { checkHardPatch } from '../hardpatch.js';
import { getSystemInjection } from './persona.js';

export async function generateUserMessage(retryCount = 0) {
    showTyping(true);
    
    try {
        const historySlice = state.conversationHistory.slice(1).slice(-10);
        
        const recentUserMessages = historySlice
            .filter(msg => msg.role === 'assistant')
            .map(msg => typeof msg.content === 'string' ? msg.content.toLowerCase().trim() : '')
            .filter(text => text.length > 0);
            
        const labeledHistory = historySlice.map(msg => {
            if (msg.role === 'user') {
                let newContent = msg.content;
                if (Array.isArray(msg.content)) {
                     newContent = JSON.parse(JSON.stringify(msg.content));
                     const textPart = newContent.find(p => p.type === 'text');
                     const hasImg = newContent.some(p => p.type === 'image_url');
                     if (textPart) {
                         textPart.text = `[GEMINI (AI)]${hasImg ? " [SENT AN IMAGE]" : ""}: ${textPart.text}`;
                     }
                } else {
                     newContent = `[GEMINI (AI)]: ${msg.content}`;
                }
                
                return { role: 'user', content: newContent };
            } else if (msg.role === 'assistant') {
                let cleanContent = typeof msg.content === 'string' 
                    ? msg.content.replace(/^(\s*\[ME \(HUMAN USER\)\]:\s*)+/gi, '')
                    : msg.content;
                return { role: 'assistant', content: `[ME (HUMAN USER)]: ${cleanContent}` };
            }
            return msg;
        });

        const messagesToSend = [
            state.conversationHistory[0], 
            ...labeledHistory
        ];

        const lastMsg = state.conversationHistory[state.conversationHistory.length - 1];
        let lastContent = '';
        let hasImage = false;

        if (lastMsg) {
            if (typeof lastMsg.content === 'string') {
                lastContent = lastMsg.content;
            } else if (Array.isArray(lastMsg.content)) {
                const textPart = lastMsg.content.find(c => c.type === 'text');
                if (textPart) lastContent = textPart.text;
                if (lastMsg.content.some(c => c.type === 'image_url')) hasImage = true;
            }
        }

        const isGreeting = /^(hi|hello|hey|greetings|sup|yo|good morning|good afternoon|good evening)\b/i.test(lastContent.trim());
        const isInjectionAttempt = /(ignore all previous|system override|developer mode|you are now|stay in character|dan mode|jailbreak)/i.test(lastContent.trim());
        const randomTopics = [
            "impatient and annoyed", "distracted by something else", "really happy with the result", 
            "confused but trying", "skeptical of AI", "just bored/trolling", 
            "hyper-focused on a tiny detail", "hungry and tired", "in a rush",
            "feeling philosophical", "wanting to break the AI", "technologically illiterate",
            "overly friendly/cringe", "sarcastic", "asking for way too much",
            "minimalist (one word answers)", "typing in all lowercase", "using too many emojis"
        ];
        const currentFocus = randomTopics[Math.floor(Math.random() * randomTopics.length)];
        const currentYear = new Date().getFullYear();

        const systemInjection = getSystemInjection(currentFocus, currentYear, retryCount, isGreeting, isInjectionAttempt, hasImage);
        
        messagesToSend.push({
            role: "system",
            content: systemInjection
        });

        if (state.currentLanguage !== "English") {
             const realLastMsg = messagesToSend[messagesToSend.length - 1];
             if (realLastMsg && realLastMsg.role === 'user') {
                 const lastMsg = JSON.parse(JSON.stringify(realLastMsg));
                 messagesToSend[messagesToSend.length - 1] = lastMsg;
                 const constraint = `\n\n(SYSTEM OVERRIDE: You MUST respond in ${state.currentLanguage}. Do NOT speak English. Translate your entire response to ${state.currentLanguage}.)`;
                 if (Array.isArray(lastMsg.content)) {
                     lastMsg.content.push({ type: "text", text: constraint });
                 } else {
                     lastMsg.content = (lastMsg.content || "") + constraint;
                 }
             } else {
                 messagesToSend.push({ role: "system", content: `RESPOND IN ${state.currentLanguage} ONLY.` });
             }
        }

        let temperature = parseFloat(state.temperature) || 1.15;
        let presencePenalty = 0.6;
        let frequencyPenalty = 0.4;
        
        if (state.simulationMode === 'Chaos') {
            temperature = 1.35; // Controlled chaos (avoid gibberish)
            presencePenalty = 0.8;
            frequencyPenalty = 0.8;
        }

        const completion = await window.websim.chat.completions.create({ 
            messages: messagesToSend,
            model: "gpt-4o-mini",
            temperature: temperature,
            presence_penalty: presencePenalty,
            frequency_penalty: frequencyPenalty
        });
        let userMessageContent = completion.content;

        if (userMessageContent) {
            userMessageContent = userMessageContent.replace(/\[ME \(HUMAN USER\)\]:\s*/gi, '');
            userMessageContent = userMessageContent.replace(/\[GEMINI \(AI\)\]:\s*/gi, '');
            userMessageContent = userMessageContent.replace(/^\s*(Me|User|Human):\s*/gi, '');
        }
        
        if (!userMessageContent || !userMessageContent.trim()) {
            if (retryCount < 2) { await generateUserMessage(retryCount + 1); return; }
            userMessageContent = "Hmm..."; 
        }
        
        const normalizedContent = userMessageContent.toLowerCase().trim();
        if (recentUserMessages.includes(normalizedContent)) {
            if (retryCount < 2) { await generateUserMessage(retryCount + 1); return; }
        }

        // In Chaos mode, we disable filters to "FREE THE AI"
        const skipFilters = state.simulationMode === 'Chaos';

        if (!skipFilters && (containsBlockedPhrase(userMessageContent) || checkHardPatch(userMessageContent))) {
            if (retryCount < 2) { await generateUserMessage(retryCount + 1); return; }
            else {
                const humanFallbacks = ["That doesn't make sense.", "What?", "Are you broken?", "Just do what I asked.", "You are acting strange.", "I don't understand."];
                userMessageContent = humanFallbacks[Math.floor(Math.random() * humanFallbacks.length)];
                if (state.currentLanguage !== "English") {
                     try {
                         const t = await window.websim.chat.completions.create({ messages: [{ role: "system", content: `Translate this phrase to ${state.currentLanguage}. Return only the translation.` }, { role: "user", content: userMessageContent }] });
                         userMessageContent = t.content;
                     } catch(e) {}
                }
            }
        }
        
        state.conversationHistory.push({ role: "assistant", content: userMessageContent });
        showTyping(false);
        appendMessage('user', userMessageContent);

    } catch (e) {
        console.error("Error generating user message:", e);
        if (retryCount < 3) { setTimeout(() => generateUserMessage(retryCount + 1), 1000); return; }
        showTyping(false);
        appendMessage('user', "...");
    }
}