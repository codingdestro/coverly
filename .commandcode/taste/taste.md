# workflow
- Present a plan first before implementing changes, then ask for confirmation before executing. Confidence: 0.85

# database
- Use database transactions when creating/updating entities with nested child relations to ensure atomic consistency. Confidence: 0.65
- Profiles have a many-to-one relationship with users (a user can create multiple resume profiles). Confidence: 0.65

# auth
- Use session cookies for authentication instead of JWT or API keys. Confidence: 0.50
