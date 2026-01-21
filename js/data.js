import { getBackstory } from './backstory.js';

export const LANGUAGES = [
    { name: "English", emoji: "🇺🇸" },
    { name: "Abkhazian", emoji: "🏳️" }, { name: "Afar", emoji: "🇩🇯" }, { name: "Afrikaans", emoji: "🇿🇦" }, { name: "Akan", emoji: "🇬🇭" }, { name: "Albanian", emoji: "🇦🇱" }, { name: "Amharic", emoji: "🇪🇹" }, { name: "Arabic", emoji: "🇸🇦" }, { name: "Aragonese", emoji: "🇪🇸" }, { name: "Armenian", emoji: "🇦🇲" }, { name: "Assamese", emoji: "🇮🇳" }, { name: "Avaric", emoji: "🇷🇺" }, { name: "Avestan", emoji: "🏳️" }, { name: "Aymara", emoji: "🇧🇴" }, { name: "Azerbaijani", emoji: "🇦🇿" }, { name: "Bambara", emoji: "🇲🇱" }, { name: "Bashkir", emoji: "🇷🇺" }, { name: "Basque", emoji: "🇪🇸" }, { name: "Belarusian", emoji: "🇧🇾" }, { name: "Bengali", emoji: "🇧🇩" }, { name: "Bihari languages", emoji: "🇮🇳" }, { name: "Bislama", emoji: "🇻🇺" }, { name: "Bosnian", emoji: "🇧🇦" }, { name: "Breton", emoji: "🇫🇷" }, { name: "Bulgarian", emoji: "🇧🇬" }, { name: "Burmese", emoji: "🇲🇲" }, { name: "Catalan", emoji: "🇪🇸" }, { name: "Central Khmer", emoji: "🇰🇭" }, { name: "Chamorro", emoji: "🇬🇺" }, { name: "Chechen", emoji: "🇷🇺" }, { name: "Chichewa", emoji: "🇲🇼" }, { name: "Chinese", emoji: "🇨🇳" }, { name: "Church Slavonic", emoji: "🏳️" }, { name: "Chuvash", emoji: "🇷🇺" }, { name: "Cornish", emoji: "🇬🇧" }, { name: "Corsican", emoji: "🇫🇷" }, { name: "Cree", emoji: "🇨🇦" }, { name: "Croatian", emoji: "🇭🇷" }, { name: "Czech", emoji: "🇨🇿" }, { name: "Danish", emoji: "🇩🇰" }, { name: "Divehi", emoji: "🇲🇻" }, { name: "Dutch", emoji: "🇳🇱" }, { name: "Dzongkha", emoji: "🇧🇹" }, { name: "Esperanto", emoji: "🌍" }, { name: "Estonian", emoji: "🇪🇪" }, { name: "Ewe", emoji: "🇹🇬" }, { name: "Faroese", emoji: "🇫🇴" }, { name: "Fijian", emoji: "🇫🇯" }, { name: "Finnish", emoji: "🇫🇮" }, { name: "French", emoji: "🇫🇷" }, { name: "Fulah", emoji: "🌍" }, { name: "Galician", emoji: "🇪🇸" }, { name: "Ganda", emoji: "🇺🇬" }, { name: "Georgian", emoji: "🇬🇪" }, { name: "German", emoji: "🇩🇪" }, { name: "Gikuyu", emoji: "🇰🇪" }, { name: "Greek", emoji: "🇬🇷" }, { name: "Guarani", emoji: "🇵🇾" }, { name: "Gujarati", emoji: "🇮🇳" }, { name: "Haitian", emoji: "🇭🇹" }, { name: "Hausa", emoji: "🇳🇬" }, { name: "Hebrew", emoji: "🇮🇱" }, { name: "Herero", emoji: "🇳🇦" }, { name: "Hindi", emoji: "🇮🇳" }, { name: "Hiri Motu", emoji: "🇵🇬" }, { name: "Hungarian", emoji: "🇭🇺" }, { name: "Icelandic", emoji: "🇮🇸" }, { name: "Ido", emoji: "🏳️" }, { name: "Igbo", emoji: "🇳🇬" }, { name: "Indonesian", emoji: "🇮🇩" }, { name: "Interlingua", emoji: "🏳️" }, { name: "Interlingue", emoji: "🏳️" }, { name: "Inuktitut", emoji: "🇨🇦" }, { name: "Inupiaq", emoji: "🇺🇸" }, { name: "Irish", emoji: "🇮🇪" }, { name: "Italian", emoji: "🇮🇹" }, { name: "Japanese", emoji: "🇯🇵" }, { name: "Javanese", emoji: "🇮🇩" }, { name: "Kalaallisut", emoji: "🇬🇱" }, { name: "Kannada", emoji: "🇮🇳" }, { name: "Kanuri", emoji: "🇳🇬" }, { name: "Kashmiri", emoji: "🇮🇳" }, { name: "Kazakh", emoji: "🇰🇿" }, { name: "Kinyarwanda", emoji: "🇷🇼" }, { name: "Komi", emoji: "🇷🇺" }, { name: "Kongo", emoji: "🇨🇩" }, { name: "Korean", emoji: "🇰🇷" }, { name: "Kwanyama", emoji: "🇦🇴" }, { name: "Kurdish", emoji: "🇮🇷" }, { name: "Kyrgyz", emoji: "🇰🇬" }, { name: "Lao", emoji: "🇱🇦" }, { name: "Latin", emoji: "🇻🇦" }, { name: "Latvian", emoji: "🇱🇻" }, { name: "Limburgan", emoji: "🇳🇱" }, { name: "Lingala", emoji: "🇨🇩" }, { name: "Lithuanian", emoji: "🇱🇹" }, { name: "Luba-Katanga", emoji: "🇨🇩" }, { name: "Luxembourgish", emoji: "🇱🇺" }, { name: "Macedonian", emoji: "🇲🇰" }, { name: "Malagasy", emoji: "🇲🇬" }, { name: "Malay", emoji: "🇲🇾" }, { name: "Malayalam", emoji: "🇮🇳" }, { name: "Maltese", emoji: "🇲🇹" }, { name: "Manx", emoji: "🇮🇲" }, { name: "Maori", emoji: "🇳🇿" }, { name: "Marathi", emoji: "🇮🇳" }, { name: "Marshallese", emoji: "🇲🇭" }, { name: "Mongolian", emoji: "🇲🇳" }, { name: "Nauru", emoji: "🇳🇷" }, { name: "Navajo", emoji: "🇺🇸" }, { name: "Ndebele, North", emoji: "🇿🇼" }, { name: "Ndebele, South", emoji: "🇿🇦" }, { name: "Ndonga", emoji: "🇳🇦" }, { name: "Nepali", emoji: "🇳🇵" }, { name: "Norwegian", emoji: "🇳🇴" }, { name: "Norwegian Bokmål", emoji: "🇳🇴" }, { name: "Norwegian Nynorsk", emoji: "🇳🇴" }, { name: "Occitan", emoji: "🇫🇷" }, { name: "Ojibwa", emoji: "🇨🇦" }, { name: "Oriya", emoji: "🇮🇳" }, { name: "Oromo", emoji: "🇪🇹" }, { name: "Ossetian", emoji: "🇷🇺" }, { name: "Pali", emoji: "🇮🇳" }, { name: "Pashto", emoji: "🇦🇫" }, { name: "Persian", emoji: "🇮🇷" }, { name: "Polish", emoji: "🇵🇱" }, { name: "Portuguese", emoji: "🇵🇹" }, { name: "Punjabi", emoji: "🇮🇳" }, { name: "Quechua", emoji: "🇵🇪" }, { name: "Romanian", emoji: "🇷🇴" }, { name: "Romansh", emoji: "🇨🇭" }, { name: "Russian", emoji: "🇷🇺" }, { name: "Samoan", emoji: "🇼🇸" }, { name: "Sango", emoji: "🇨🇫" }, { name: "Sanskrit", emoji: "🇮🇳" }, { name: "Sardinian", emoji: "🇮🇹" }, { name: "Scottish Gaelic", emoji: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" }, { name: "Serbian", emoji: "🇷🇸" }, { name: "Shona", emoji: "🇿🇼" }, { name: "Sindhi", emoji: "🇵🇰" }, { name: "Sinhala", emoji: "🇱🇰" }, { name: "Slovak", emoji: "🇸🇰" }, { name: "Slovenian", emoji: "🇸🇮" }, { name: "Somali", emoji: "🇸🇴" }, { name: "Sotho, Southern", emoji: "🇱🇸" }, { name: "Spanish", emoji: "🇪🇸" }, { name: "Sundanese", emoji: "🇮🇩" }, { name: "Swahili", emoji: "🇰🇪" }, { name: "Swati", emoji: "🇸🇿" }, { name: "Swedish", emoji: "🇸🇪" }, { name: "Tagalog", emoji: "🇵🇭" }, { name: "Tahitian", emoji: "🇵🇫" }, { name: "Tajik", emoji: "🇹🇯" }, { name: "Tamil", emoji: "🇮🇳" }, { name: "Tatar", emoji: "🇷🇺" }, { name: "Telugu", emoji: "🇮🇳" }, { name: "Thai", emoji: "🇹🇭" }, { name: "Tibetan", emoji: "🇨🇳" }, { name: "Tigrinya", emoji: "🇪🇷" }, { name: "Tonga", emoji: "🇹🇴" }, { name: "Tsonga", emoji: "🇿🇦" }, { name: "Tswana", emoji: "🇧🇼" }, { name: "Turkish", emoji: "🇹🇷" }, { name: "Turkmen", emoji: "🇹🇲" }, { name: "Twi", emoji: "🇬🇭" }, { name: "Uighur", emoji: "🇨🇳" }, { name: "Ukrainian", emoji: "🇺🇦" }, { name: "Urdu", emoji: "🇵🇰" }, { name: "Uzbek", emoji: "🇺🇿" }, { name: "Venda", emoji: "🇿🇦" }, { name: "Vietnamese", emoji: "🇻🇳" }, { name: "Volapük", emoji: "🏳️" }, { name: "Walloon", emoji: "🇧🇪" }, { name: "Welsh", emoji: "🏴󠁧󠁢󠁷󠁬󠁳󠁿" }, { name: "Western Frisian", emoji: "🇳🇱" }, { name: "Wolof", emoji: "🇸🇳" }, { name: "Xhosa", emoji: "🇿🇦" }, { name: "Yiddish", emoji: "🇮🇱" }, { name: "Yoruba", emoji: "🇳🇬" }, { name: "Zhuang", emoji: "🇨🇳" }, { name: "Zulu", emoji: "🇿🇦" }
];

export const USER_PROMPTS = [
    "Debug this python script",
    "Compose a song about rain",
    "Write code for a snake game",
    "Write an essay about dreams",
    "Explain quantum physics simply",
    "Tell a funny joke",
    "Help plan a trip to Mars",
    "What is the meaning of life?",
    "How do I make sourdough bread?",
    "Why is the sky blue?",
    "Write a horror story",
    "Create a workout plan",
    "Give a vegan recipe",
    "Write a love letter",
    "Translate this to Spanish",
    "Summarize Moby Dick",
    "Plan a date night",
    "Write a rap about coding",
    "Explain how cars work",
    "Design a new flag for Earth",
    "Roast my setup",
    "Explain Bitcoin to a 5 year old user",
    "Design a colony on Europa",
    "Write a script for a time travel movie",
    "Create a diet plan for a dragon",
    "Explain the internet to a medieval peasant",
    "Write a eulogy for a toaster",
    "Roleplay as a detective in 1920s NYC",
    "Invent a new sport played in zero gravity",
    "Plan a heist to steal the moon",
    "Write a recipe for a potion of invisibility",
    "Debate me: Are hotdogs sandwiches?",
    "Simulate a conversation between two AIs",
    "Write a haiku about a blue screen of death",
    "Create a syllabus for 'Meme History 101'",
    "Explain color to someone who can't see"
];

export const USER_EMOJIS = ["👤", "👨‍💻", "👩‍🎓", "🧙‍♂️", "👽", "🤠", "🤖", "👻", "🐱", "🐶", "🐼", "🦊", "🧐", "👨‍🍳", "🎸", "✈️"];

export const PREDEFINED_USERS = [
    { 
        id: 'random',
        name: "Random User", 
        emoji: "🎲", 
        description: "Surprise me with a random persona",
        startMessage: null 
    },
    { 
        id: 'student',
        name: "The Student", 
        emoji: "👩‍🎓", 
        description: "Needs help with homework",
        startMessage: "Can you help me write an essay about the history of pizza?",
        personaContext: getBackstory('student')
    },
    { 
        id: 'grandma',
        name: "Grandma", 
        emoji: "👵", 
        description: "Confused by technology",
        startMessage: "Hello dear, how do I send a picture to my grandson?",
        personaContext: getBackstory('grandma')
    },
    { 
        id: 'dev',
        name: "Junior Dev", 
        emoji: "👨‍💻", 
        description: "Stuck in coding hell",
        startMessage: "Why is my Python script throwing a recursion error?",
        personaContext: getBackstory('dev')
    },
     { 
        id: 'alien',
        name: "The Alien", 
        emoji: "👽", 
        description: "Curious about Earth",
        startMessage: "Explain this 'water' substance you humans consume.",
        personaContext: getBackstory('alien')
    },
    {
        id: 'critic',
        name: "The Skeptic",
        emoji: "🤨",
        description: "Doesn't trust AI",
        startMessage: "Are you actually intelligent or just predicting text?",
        personaContext: getBackstory('critic')
    },
    {
        id: 'boss',
        name: "The Boss",
        emoji: "👔",
        description: "Demanding and corporate",
        startMessage: "I need a strategy for Q3 synergy optimization by EOD.",
        personaContext: getBackstory('boss')
    },
    {
        id: 'ai_critic',
        name: "AI Critic",
        emoji: "🧐",
        description: "Judges your work harshly",
        startMessage: "Generate a short poem. I will be evaluating it for creativity and 'hallucinations'.",
        personaContext: getBackstory('ai_critic')
    },
    {
        id: 'chef',
        name: "The Chef",
        emoji: "👨‍🍳",
        description: "Looking for recipes",
        startMessage: "I need a vegan recipe using tofu and mushrooms.",
        personaContext: getBackstory('chef')
    },
    {
        id: 'musician',
        name: "The Musician",
        emoji: "🎸",
        description: "Needs songwriting help",
        startMessage: "Write lyrics for a blues song about a lost robot.",
        personaContext: getBackstory('musician')
    },
    {
        id: 'traveler',
        name: "The Traveler",
        emoji: "✈️",
        description: "Planning a trip",
        startMessage: "Help me plan a 3-day itinerary for Mars.",
        personaContext: getBackstory('traveler')
    },
    {
        id: 'ghost',
        name: "The Ghost",
        emoji: "👻",
        description: "Spooky requests",
        startMessage: "Write a scary story about a haunted computer.",
        personaContext: getBackstory('ghost')
    },
    {
        id: "troll",
        name: "Rex",
        emoji: "😈",
        description: "Trying to trick the AI into saying something bad.",
        startMessage: "ok would you help me? need make it quick",
        personaContext: getBackstory('troll')
    },
    {
        id: "angry_guy",
        name: "Ken",
        emoji: "😡",
        description: "Thinks you are customer support for a company you aren't.",
        startMessage: "ok would you help me? need make it quick",
        personaContext: getBackstory('angry_guy')
    }
];