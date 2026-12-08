export const normalizeSkill = (skill: string) => skill.trim().toLowerCase();
const relatedGroups = [['guitar', 'music theory'], ['budgeting', 'finance'], ['javascript', 'typescript'], ['photography', 'photo editing']];
export function skillSimilarity(a: string, b: string): number {
  const x = normalizeSkill(a), y = normalizeSkill(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  return relatedGroups.some(group => group.includes(x) && group.includes(y)) ? 0.8 : 0;
}
export function matchSkills(myTeach: string[], myLearn: string[], teach: string[], learn: string[]) {
  const theyTeach = teach.filter(skill => myLearn.some(mine => skillSimilarity(skill, mine) >= 0.7));
  const theyLearn = learn.filter(skill => myTeach.some(mine => skillSimilarity(skill, mine) >= 0.7));
  if (!theyTeach.length || !theyLearn.length) return null;
  const exactTeach = teach.filter(skill => myLearn.some(mine => skillSimilarity(skill, mine) === 1));
  const exactLearn = learn.filter(skill => myTeach.some(mine => skillSimilarity(skill, mine) === 1));
  const perfect = exactTeach.length > 0 && exactLearn.length > 0;
  const directionScore = (offered: string[], wanted: string[]) => Math.max(...offered.flatMap(a => wanted.map(b => skillSimilarity(a, b))));
  return { matchedSkills: { theyTeach: perfect ? exactTeach : theyTeach, theyLearn: perfect ? exactLearn : theyLearn }, matchScore: Math.round(100 * (directionScore(teach, myLearn) + directionScore(learn, myTeach)) / 2), matchType: perfect ? 'perfect' as const : 'related' as const };
}
export function validateProfile(profile: { full_name: string; bio: string; avatar_url?: string; teachSkills: string[]; learnSkills: string[] }) {
  if (profile.full_name.trim().length < 2 || profile.full_name.trim().length > 100) return 'Name must contain 2–100 characters.';
  if (profile.bio.length > 1000) return 'Bio must contain at most 1,000 characters.';
  if (profile.teachSkills.length > 20 || profile.learnSkills.length > 20) return 'Add at most 20 skills to each list.';
  if ([...profile.teachSkills, ...profile.learnSkills].some(s => !s.trim() || s.trim().length > 60)) return 'Each skill must contain 1–60 characters.';
  if (profile.avatar_url && !/^https:\/\//i.test(profile.avatar_url)) return 'Photo URL must use HTTPS.';
  return null;
}
