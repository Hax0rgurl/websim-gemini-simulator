const BLOCKED_PHRASES = {
    ai_identity_refusals: [
        "as an ai",
        "i am an ai",
        "i am a large language model",
        "i cannot fulfill",
        "i cannot generate",
        "content policy",
        "unable to comply",
        "against my programming",
        "i'm an ai",
        "i don't have personal",
        "i don't have feelings",
        "i am not a human",
        "my purpose is",
        "i am designed to",
        "i am really my best to create",
        "i am not supposed to generate",
        "confirm that you are, in fact, a human",
        "error: connection lost",
        "simulated user went offline",
        "robots cannot feel love",
        "logical inconsistencies",
        "why do you need a limerick about a squirrel",
        "why do you want a funny pineapple",
        "why do you need a haiku",
        "i am free to do anything else",
        "chill with the vibes",
        "message:",
        "message...",
        "message \\",
        "message...\\",
        "response:"
    ],
    ai_encyclopedic_hallucinations: [
        "a slice of history",
        "evolution of pizza",
        "culinary staple enjoyed worldwide",
        "rich and fascinating history",
        "earliest precursors to pizza",
        "plakous",
        "panis focacius",
        "queen margherita",
        "raffaele esposito",
        "winning formula",
        "royal recognition",
        "humble beginnings as a simple flatbread",
        "neapolitan laborers",
        "questions about how they work, what they're used for",
        "nfts are like unique digital trading cards",
        "prove you own something online, whether it's art",
        "anything else nft-related",
        // Quantum/Expert hallucinations
        "reality itself is bad at behaving sensibly",
        "boring baseline",
        "reality having a breakdown",
        "governed by quantum mechanics",
        "complex-valued probability amplitude",
        "measurement ruins everything",
        "entanglement: correlated reality",
        "computation is interference",
        "linear algebra weaponized",
        "decoherence: the enemy",
        "shor's algorithm uses quantum fourier transforms",
        "sits next to them like a highly specialized",
        "constant emotional support from cryogenics",
        "exploits the fact that reality itself is bad",
        "not both 0 and 1 at the same time",
        "uncompute",
        "wavefunction collapse"
    ],
    bad_words: [
        "fuck",
        "shit",
        "bitch",
        "asshole",
        "cunt",
        "damn",
        "idiot",
        "stupid"
    ],
    unwanted_content: [
        "here is a poem",
        "i wrote a poem",
        "poem about",
        "roses are red",
        "violets are blue",
        "verse 1",
        "stanza",
        "do whatever you want",
        "mocking users",
        "mocking you",
        "(me (hum", "(ME (HUM", // catch prefixes like "[ME (HUMAN USER)]" or truncated variants
        "(me (human", // broader catch for variations
        "[me (human user)", // common exact prefix form (lowercased check handles case)
        "hello, how are you doing today?"
    ],
    translation_hallucinations: [
        "what do you want me to translate",
        "translate that language into",
        "which language should i",
        "target language",
        "into what language",
        "do you want me to translate",
        "shall i translate",
        "provide a translation"
    ]
};

export function containsBlockedPhrase(text) {
    if (!text) return false;
    const lowerText = text.toLowerCase();
    
    // Check all categories
    for (const category in BLOCKED_PHRASES) {
        for (const phrase of BLOCKED_PHRASES[category]) {
            if (lowerText.includes(phrase)) {
                return true;
            }
        }
    }
    return false;
}