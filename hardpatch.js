const ASSISTANT_WORK_PATTERNS = [
    // Patterns where the user provides the work (which they shouldn't do)
    /here (is|are) the (code|script|function|solution|essay|story|poem|lyrics|answer|text)/i,
    /here\'s the (code|script|solution|essay|story|text)/i,
    /i (have|can) (generated|created|written|drafted|provided) the/i,
    /sure,? (here|this) is/i,
    /certainly/i,
    /of course,? here/i,
    /happy to (help|assist|provide)/i,
    /glad to (help|assist)/i,
    /as (requested|asked)/i,
    
    // Assistant-style closers
    /hope this helps/i,
    /let me know if/i,
    /is there anything else/i,
    /feel free to ask/i,
    /further assistance/i,
    
    // AI Identity Leaks
    /as an ai/i,
    /language model/i,
    /my programming/i,
    /content policy/i,
    /i cannot fulfill/i, // This is an AI refusal. The user should refuse like a human ("I can't do that"), not an AI.
    
    // Technical Artifacts (The user shouldn't be outputting code blocks)
    /```/,
    /console\.log/i,
    /print\(/i,
    /import .* from/i,
    /def .*:/i,
    /function.*\{/i,
    
    // Translation Assistant behaviors
    /what (do|would) you want me to translate/i,
    /translate (that|this) language into/i,
    /(into|to) (what|which) language/i
];

export function checkHardPatch(text) {
    if (!text) return false;
    const lower = text.toLowerCase();
    return ASSISTANT_WORK_PATTERNS.some(regex => regex.test(lower));
}