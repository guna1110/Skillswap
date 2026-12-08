import { describe, expect, test } from 'bun:test';
import { matchSkills, skillSimilarity, validateProfile } from './matching';
describe('two-way exchange', () => {
 test('rejects a one-way skill match', () => expect(matchSkills(['Cooking'],['Guitar'],['Guitar'],['Yoga'])).toBeNull());
 test('accepts mutual teaching and learning', () => expect(matchSkills(['Finance'],['Guitar'],['Guitar'],['Finance'])?.matchType).toBe('perfect'));
 test('recognizes related guitar and music theory above 0.7', () => expect(skillSimilarity('guitar','music theory')).toBeGreaterThanOrEqual(0.7));
 test('recognizes related budgeting and finance', () => expect(skillSimilarity('budgeting','finance')).toBe(0.8));
 test('keeps a valid related exchange when both directions are related', () => expect(matchSkills(['budgeting'],['guitar'],['music theory'],['finance'])?.matchType).toBe('related'));
 test('does not treat a one-direction exact overlap as a mutual exchange', () => expect(matchSkills(['finance'],['guitar'],['guitar'],['cooking'])).toBeNull());
 test('normalizes spaces and case', () => expect(skillSimilarity(' Guitar ','guitar')).toBe(1));
 test('requires both related directions', () => expect(matchSkills(['Yoga'],['Guitar'],['Music theory'],['Finance'])).toBeNull());
 test('preserves independent teach and learn lists', () => {const teach=['Finance'],learn=['Guitar'];matchSkills(teach,learn,['Guitar'],['Finance']);expect(teach).toEqual(['Finance']);expect(learn).toEqual(['Guitar']);});
 test('rejects insecure photo addresses', () => expect(validateProfile({full_name:'Member',bio:'',avatar_url:'http://example.test/photo',teachSkills:[],learnSkills:[]})).toBe('Photo URL must use HTTPS.'));
});
