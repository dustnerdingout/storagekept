# Kickoff prompt

Paste this into Claude Code as your first message:

```
Read CLAUDE.md and prototype/index.html. Then plan the build in phases and wait for my OK.
Phase 1: scaffold Vite + React + TS, port the UI with mock data so I can see it running.
Phase 2: add Supabase (schema SQL + RLS, auth, real data).
Phase 3: labels printing, CSV/backup, polish, deploy.
```

# Before phase 2

1. Make a free project at supabase.com
2. Copy the Project URL and anon key from Project Settings > API
3. Put them in a `.env.local` file when Claude Code asks
