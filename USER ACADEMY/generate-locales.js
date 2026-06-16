import fs from 'fs';
import path from 'path';

const apiKey = 'AIzaSyC0ZrBzIxWgc0jV7VGcAEcBRANoJVsSTiw';
const baseStrings = {
  "common": {
    "browse": "Browse",
    "bookmarked": "Bookmarked",
    "recently_viewed": "Recently Viewed",
    "search": "Search content...",
    "newest": "Newest",
    "no_results": "No content found.",
    "load_more": "Load More",
    "back": "Back to Academy",
    "loading": "Loading content...",
    "featured": "FEATURED",
    "reset": "Reset All",
    "error_load": "Failed to load content. Please try again later.",
    "something_wrong": "Something went wrong.",
    "category": "Category",
    "focus_areas": "Focus Areas"
  },
  "content": {
    "type": "Content Type",
    "video": "Video",
    "audio": "Audio",
    "reading": "Reading",
    "exercise": "Exercise",
    "image": "Image",
    "by": "By"
  },
  "categories": {
    "balance": "Balance",
    "communication": "Communication",
    "empowerment": "Empowerment",
    "performance": "Performance",
    "presence": "Presence",
    "purpose": "Purpose",
    "uncategorized": "Uncategorized"
  },
  "focus_areas": {
    "appreciation": "Appreciation",
    "authenticity": "Authenticity",
    "centeredness": "Centeredness",
    "collaboration": "Collaboration",
    "conflict_management": "Conflict Management",
    "delegation": "Delegation",
    "emotional_intelligence": "Emotional Intelligence",
    "emotional_regulation": "Emotional Regulation",
    "feedback": "Feedback",
    "goal_setting": "Goal Setting",
    "growth_mindset": "Growth Mindset",
    "mindfulness": "Mindfulness",
    "motivation": "Motivation",
    "problem_solving": "Problem Solving",
    "resilience": "Resilience",
    "time_management": "Time Management",
    "values": "Values",
    "vision": "Vision"
  }
};

const languages = [
  'en', 'es', 'fr', 'pt', 'de', 'ar', 'hi', 'bn', 'zh', 'ja',
  'id', 'tr', 'vi', 'ko', 'ru', 'it', 'pl', 'th', 'tl'
];

async function translate(texts, targetLang) {
  const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      q: texts,
      target: targetLang,
      format: 'text'
    })
  });
  const data = await response.json();
  if (!data.data || !data.data.translations) {
      console.error(`Error translating to ${targetLang}:`, data);
      return texts.map(t => ({ translatedText: t }));
  }
  return data.data.translations;
}

async function run() {
  const categories = Object.keys(baseStrings);
  const keys = [];
  const flatTexts = [];

  for (const cat of categories) {
    for (const key in baseStrings[cat]) {
      keys.push({ cat, key });
      flatTexts.push(baseStrings[cat][key]);
    }
  }

  for (const lang of languages) {
    try {
      console.log(`Translating to ${lang}...`);
      const results = await translate(flatTexts, lang);
      const translated = JSON.parse(JSON.stringify(baseStrings));
      
      for (let i = 0; i < results.length; i++) {
        const { cat, key } = keys[i];
        translated[cat][key] = results[i].translatedText;
      }

      fs.writeFileSync(path.join('src', 'i18n', 'locales', `${lang}.json`), JSON.stringify(translated, null, 2));
      console.log(`Successfully saved ${lang}.json`);
    } catch (err) {
      console.error(`Failed ${lang}:`, err);
    }
  }
}

run();
