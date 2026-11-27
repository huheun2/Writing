import type { TopicCard } from '../types/writing';

export const COACH_AVATAR_URL = '/src/assets/images/coach_minji_kid_avatar_1795745082982.jpg';

export const TOPIC_CARDS: TopicCard[] = [
  {
    id: 'bear-park',
    title: "Bear's Park Soccer",
    subtitle: 'Playing soccer with friends at the sunny park',
    cefrPrompt: 'Describe a fun weekend game in the park with a friend.',
    imageUrl: '/src/assets/images/topic_bear_park_1795744254476.jpg',
    necessaryWords: ['weekend', 'park', 'soccer', 'because', 'won', 'excited'],
  },
  {
    id: 'grandma-dinner',
    title: "Grandma's Salmon Dinner",
    subtitle: 'Eating fresh salmon with family at grandma’s house',
    cefrPrompt: 'Describe visiting family and sharing a special warm meal.',
    imageUrl: '/src/assets/images/topic_grandma_dinner_1795744254933.jpg',
    necessaryWords: ['grandma', 'salmon', 'fresh', 'delicious', 'family', 'dinner'],
  },
  {
    id: 'school-festival',
    title: 'School Music Festival',
    subtitle: 'Enjoying guitar music and lemonade booths with friends',
    cefrPrompt: 'Write about a lively afternoon at a school festival.',
    imageUrl: '/src/assets/images/topic_school_festival_1795744255206.jpg',
    necessaryWords: ['festival', 'guitar', 'lemonade', 'cheerful', 'music', 'shared'],
  },
  {
    id: 'rainy-weekend',
    title: 'Rainy Weekend Indoors',
    subtitle: 'Reading a good book with warm cocoa by the window',
    cefrPrompt: 'Describe a peaceful rainy afternoon spent indoors.',
    imageUrl: '/src/assets/images/topic_rainy_weekend_1795744255729.jpg',
    necessaryWords: ['rainy', 'window', 'book', 'warm', 'quiet', 'relaxed'],
  },
  {
    id: 'camping-trip',
    title: 'Starry Night Camping',
    subtitle: 'Singing beside a campfire under the starry sky',
    cefrPrompt: 'Tell a story about an outdoor night around a campfire.',
    imageUrl: '/src/assets/images/topic_camping_trip_1795744255507.jpg',
    necessaryWords: ['tent', 'campfire', 'stars', 'night', 'together', 'memorable'],
  },
];
