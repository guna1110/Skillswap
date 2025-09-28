import { UserProfile } from "@/components/ProfileCard";

export const mockUsers: UserProfile[] = [
  {
    id: "1",
    name: "Sarah Chen",
    bio: "Passionate about sharing knowledge and learning new things. Love connecting with creative minds!",
    teachSkills: ["JavaScript", "React", "UI/UX Design", "Photography"],
    learnSkills: ["Spanish", "Guitar", "Cooking", "Watercolor Painting"]
  },
  {
    id: "2", 
    name: "Marcus Johnson",
    bio: "Professional chef turned coding enthusiast. Always excited to teach cooking and learn tech skills.",
    teachSkills: ["Cooking", "French Cuisine", "Baking", "Food Photography"],
    learnSkills: ["Python", "Machine Learning", "JavaScript", "Digital Marketing"]
  },
  {
    id: "3",
    name: "Elena Rodriguez", 
    bio: "Language lover and guitar teacher. Enjoy helping others discover the joy of music and languages.",
    teachSkills: ["Spanish", "Guitar", "Flamenco", "Translation"],
    learnSkills: ["React", "UI/UX Design", "Photography", "Yoga"]
  },
  {
    id: "4",
    name: "David Kim",
    bio: "Marketing professional with a creative side. Love teaching digital skills and learning hands-on crafts.",
    teachSkills: ["Digital Marketing", "Content Writing", "Social Media", "SEO"],
    learnSkills: ["Watercolor Painting", "Cooking", "Woodworking", "Photography"]
  },
  {
    id: "5",
    name: "Lisa Park",
    bio: "Yoga instructor and wellness enthusiast. Passionate about mindful living and continuous learning.",
    teachSkills: ["Yoga", "Meditation", "Wellness Coaching", "Healthy Cooking"],
    learnSkills: ["French Cuisine", "Guitar", "Digital Marketing", "Photography"]
  },
  {
    id: "6",
    name: "Ahmed Hassan",
    bio: "Software engineer who loves teaching programming. Always looking to expand my creative horizons.",
    teachSkills: ["Python", "Machine Learning", "Data Analysis", "Algorithm Design"],
    learnSkills: ["Arabic Calligraphy", "Cooking", "Guitar", "Watercolor Painting"]
  }
];

export const currentUser: UserProfile = {
  id: "current",
  name: "Alex Thompson",
  bio: "Full-stack developer passionate about learning and teaching. Love connecting with fellow creators!",
  teachSkills: ["JavaScript", "React", "Node.js", "Photography"],
  learnSkills: ["Spanish", "Guitar", "Cooking", "Yoga"]
};

// Function to find matches for the current user
export function findMatches(user: UserProfile, allUsers: UserProfile[]): UserProfile[] {
  return allUsers.filter(otherUser => {
    // Check if there's a mutual skill match
    const canTeachToOther = user.teachSkills.some(skill => 
      otherUser.learnSkills.includes(skill)
    );
    const canLearnFromOther = user.learnSkills.some(skill => 
      otherUser.teachSkills.includes(skill)
    );
    
    return canTeachToOther && canLearnFromOther;
  });
}

export const allSkills = [
  "JavaScript", "React", "Python", "UI/UX Design", "Photography", "Spanish", 
  "Guitar", "Cooking", "French Cuisine", "Baking", "Machine Learning", 
  "Digital Marketing", "Flamenco", "Translation", "Watercolor Painting", 
  "Yoga", "Meditation", "Wellness Coaching", "Content Writing", "Social Media",
  "SEO", "Data Analysis", "Node.js", "Healthy Cooking", "Woodworking",
  "Arabic Calligraphy", "Algorithm Design"
];