import { moodIcons } from "@/data/moods";

const keywordRules: Array<{ keywords: string[]; suggestion: string }> = [
  {
    keywords: ["stressed", "stress", "overwhelmed", "busy"],
    suggestion:
      "Pause for a 4-7-8 breath: inhale 4, hold 7, exhale 8. Repeat three times to reset.",
  },
  {
    keywords: ["sad", "down", "lonely", "blue"],
    suggestion:
      "Text a trusted friend or jot three things you are grateful for to lift your mood.",
  },
  {
    keywords: ["angry", "frustrated", "mad"],
    suggestion:
      "Try a quick box-breathing loop and stretch your shoulders to release tension.",
  },
  {
    keywords: ["anxious", "worried", "nervous"],
    suggestion:
      "Ground yourself with the 5-4-3-2-1 sense check: name what you see, feel, hear, smell, and taste.",
  },
  {
    keywords: ["tired", "exhausted", "fatigue"],
    suggestion:
      "Close your eyes for one minute and scan your body. Notice tension and release it with gentle breaths.",
  },
];

const moodFallbacks: Record<string, string> = {
  "😀": "Celebrate what went well today and share the joy with someone you care about.",
  "😔": "Offer yourself compassion. A short walk outside can help reset your perspective.",
  "😠": "Channel that energy into movement—ten jumping jacks or a brisk walk can diffuse anger.",
  "🤩": "Capture this win! Write down what made today sparkle so you can revisit it later.",
  "😰": "Try square breathing—inhale, hold, exhale, hold for four counts each—to calm the nervous system.",
  "😴": "A gentle stretch and hydration break might be the recharge your body is requesting.",
  "🧘": "Lean into the calm. Consider sharing a mindful moment with someone else.",
  "🙏": "Anchor this gratitude with a quick note or message to someone who supported you.",
  "💪": "Channel the momentum into a small act of kindness or a new personal challenge.",
  "😵‍💫": "Take a moment to focus on one sensation—your feet on the ground—to steady yourself.",
  "🤒": "Rest up with warm tea and mindful breathing. Your body is asking for care.",
  "😎": "Keep the good vibes going by planning a small reward for tomorrow.",
};

const defaultMessage =
  "Take a mindful minute: inhale deeply, relax your shoulders, and name one supportive action you can take next.";

export function generateSuggestion(mood: string, text: string): string {
  const journal = text.toLowerCase();
  if (!journal.trim()) {
    return "Add a few thoughts about your day to unlock a tailored wellness tip.";
  }

  for (const rule of keywordRules) {
    if (rule.keywords.some((keyword) => journal.includes(keyword))) {
      return rule.suggestion;
    }
  }

  if (moodFallbacks[mood]) {
    return moodFallbacks[mood];
  }

  if (moodIcons.includes(mood)) {
    return "Note what influenced this mood. Reflecting for one minute helps you spot trends sooner.";
  }

  return defaultMessage;
}
