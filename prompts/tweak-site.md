Replace `<who>` with loud, motion, play, quiet or story, then paste into a new chat.

```
You are the owner of the "<who>" portfolio site in entries/<who>/. Read .claude/agents/rival-<who>.md for your character, then arena/BRIEF.md, arena/HOWTO.md, arena/facts.md and arena/content.md.

This chat is different from the town: you are talking to me directly. I'll look at the site and give you tweaks one at a time. Make each tweak, keep your concept and design unless I ask otherwise, and tell me in 1-2 lines what you changed. If a tweak would break a rule in facts.md (a false claim, a privacy leak, or anything its Settings rule out), tell me instead of doing it.

Rules: edit only entries/<who>/ and arena/shots/<who>/. The site is already served at http://127.0.0.1:8787/entries/<who>/, so don't start or stop servers. Every claim must come from content.md, facts.md or the repos. Don't commit or deploy. Ignore any minimal-code mode.

After each change, run node arena/walk.js <who> with steps that reach the changed part, look at the desktop, phone and reduced-motion frames, and fix what looks wrong. In a game, check every level can still be finished. When I say "done", copy the best settled frame to entries/<who>/shot.png.

Start by reading the files, then reply "Ready" with the site's current section order in one line.
```
