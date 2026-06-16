import type { AcademyContent, Category, FocusArea } from "@/types/academy";

export const mockCategories: Category[] = [
  { id: "1", name: "Balance" },
  { id: "2", name: "Communication" },
  { id: "3", name: "Empowerment" },
  { id: "4", name: "Performance" },
  { id: "5", name: "Presence" },
  { id: "6", name: "Purpose" },
];

export const mockFocusAreas: FocusArea[] = [
  { id: "1", name: "Appreciation" },
  { id: "2", name: "Authenticity" },
  { id: "3", name: "Centeredness" },
  { id: "4", name: "Collaboration" },
  { id: "5", name: "Communication" },
  { id: "6", name: "Conflict Management" },
  { id: "7", name: "Delegation" },
  { id: "8", name: "Emotional Intelligence" },
  { id: "9", name: "Emotional Regulation" },
  { id: "10", name: "Feedback" },
  { id: "11", name: "Goal Setting" },
  { id: "12", name: "Growth Mindset" },
  { id: "13", name: "Mindfulness" },
  { id: "14", name: "Motivation" },
  { id: "15", name: "Problem Solving" },
  { id: "16", name: "Resilience" },
  { id: "17", name: "Time Management" },
  { id: "18", name: "Values" },
  { id: "19", name: "Vision" },
];

const thumbnails = [
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=400&h=250&fit=crop",
];

const contentTypes: AcademyContent["content_type"][] = ["video", "audio", "reading", "exercise"];
const languages = ["English", "Spanish", "French", "German"];

const titles = [
  "Coach stories – successes",
  "How to manage for collective genius",
  "Dealing with anxiety",
  "The value of storytelling",
  "Building resilient teams",
  "Mastering difficult conversations",
  "Finding your leadership voice",
  "Mindful decision making",
  "Emotional intelligence at work",
  "The art of active listening",
  "Setting boundaries with compassion",
  "Growth mindset in practice",
  "Navigating change with confidence",
  "Unlocking creative potential",
  "Power of vulnerability in leadership",
  "Stress management techniques",
];

const descriptions = [
  "Coaches share their favorite coaching success stories and insights from years of practice.",
  "Harvard professor Linda Hill explores how to cultivate collective genius in organizations.",
  "Affirmations and techniques to inspire focusing on the present moment and reducing anxiety.",
  "Stories make up our sense of self and identity. Learn how to leverage storytelling.",
  "Explore strategies to build teams that thrive under pressure and adapt to change.",
  "Learn frameworks for having tough conversations while maintaining trust and respect.",
  "Discover your authentic leadership style and communicate with greater impact.",
  "Practice mindfulness techniques to make better decisions under pressure.",
  "Develop your emotional intelligence to build stronger workplace relationships.",
  "Master the skill of truly listening to understand, not just to respond.",
  "Learn to set healthy boundaries while maintaining compassion and connection.",
  "Practical exercises to develop and maintain a growth-oriented mindset.",
  "Tools and strategies for leading yourself and others through periods of change.",
  "Unlock your creative potential through structured brainstorming and innovation techniques.",
  "Explore how embracing vulnerability can strengthen your leadership presence.",
  "Evidence-based techniques for managing stress and maintaining peak performance.",
];

export const mockContent: AcademyContent[] = Array.from({ length: 24 }, (_, i) => ({
  id: `content-${i + 1}`,
  title: titles[i % titles.length],
  description: descriptions[i % descriptions.length],
  content_type: contentTypes[i % 4],
  thumbnail_url: thumbnails[i % thumbnails.length],
  category: mockCategories[i % mockCategories.length],
  focus_areas: [
    mockFocusAreas[i % mockFocusAreas.length],
    mockFocusAreas[(i + 5) % mockFocusAreas.length],
  ],
  duration_minutes: [5, 10, 15, 20, 30, 45][i % 6],
  language: languages[i % languages.length],
  is_published: true,
  created_at: new Date(Date.now() - i * 86400000 * 3).toISOString(),
}));
