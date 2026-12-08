# Engineering rules
- Use the generated database client and types; never edit generated connection credentials.
- Save profile and skill edits through the atomic save_profile RPC so partial failures do not erase skills.
- Use bounded discover_users for limited identity/skill discovery; full profiles remain restricted to owners and accepted contacts.
- Keep deterministic related-skill rules in matching.ts aligned with database skill_similarity; both directions must meet 0.7.
- Require accepted connections and consent before chat; database policies enforce access independently of the UI.
- Video entry must not access media or create sessions until genuine signaling and connectivity are implemented.
