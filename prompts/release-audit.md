Goal: every site in entries/{loud,motion,play,quiet,story}/ ends with a Warden verdict of SHIP, meaning no open Critical or High issue.

0. Setup. Check that http://127.0.0.1:8787/town/ answers. If it does not, start the town with `nohup python3 town/server.py &` and confirm it loads. Make the folder arena/shots/warden/.

1. Audit. Start five `warden` agents in parallel in one message, one per site, each with the prompt "<who>". Wait for all five. Collect each verdict, its counts, its blocking IDs and its LEAK line.

2. Leaks. If any warden reports LEAK: yes, tell me at once: the site, the file and the kind of data, never the value. Then carry on.

3. Fix. For each NO-SHIP site, start that site's owner (rival-<who>) as a new agent with this message: "The Warden's report is at arena/checks/warden-on-<who>.md. Fix every Critical and High issue, plus any Medium that is a one-line fix, inside entries/<who>/ only. Keep your concept, art and design. Do not add claims. Do not publish weaknesses. Run node arena/walk.js <who> with your own steps, look at the frames, refresh shot.png if the look changed, and reply with each W- ID and what you changed." Run up to three owners in parallel. A site is never touched by two agents at once.

4. Recheck. For each fixed site, start a `warden` with the prompt "recheck <who>". If anything is still Critical or High, send it back to the owner, continuing the same owner agent with SendMessage, then recheck again. Stop after 2 fix-recheck rounds per site.

5. Final check. Search all five entries/ folders together for job-seeking phrases, phone numbers, absolute user paths, links to anything under "Never link" in facts.md, and any http:// or https:// asset loads without a licence. Apply my Settings. Report any hits.

Budget: about 30 agent turns in total. Rules for everyone: never ask me anything, use no connectors and no memory search, never open .context, .history or ~/.claude, never run code from arena/repos/, and do not commit, push or deploy.

Finish with:
- a table with one row per site: final verdict, Critical/High/Medium/Low counts, issues fixed, issues still open, and LEAK yes/no
- the production headers the host must set (merge them from the five reports)
- each remaining open issue, one line each
