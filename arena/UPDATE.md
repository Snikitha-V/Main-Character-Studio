# Content-update prompt
How any site in `entries/<who>/` is brought in line with new content. The `updater` agent follows it; it also works pasted into a chat with the site name filled in.

> Update the portfolio site in `entries/<who>/` for this change: `<the change, in the owner's words>`.
>
> Facts come only from `arena/facts.md` and `arena/content.md`. Follow every rule in `facts.md`, especially "Never claim".
>
> Change only what this update touches. The site may carry approved detail that `content.md` does not (demos, formulas, extra numbers): leave it. Remove something only when the change replaces it or the owner asks.
>
> Keep the design exactly as it is: layout, fonts, colours, art, motion and interactions. Keep the site's own voice; read `.claude/agents/rival-<who>.md` for it.
>
> - **The owner comes first.** The intro saying who they are is on the first screen, before any project. Never lead with project 1.
> - Order everywhere (scenes, plain view, nav, numbering, keyboard, phone, reduced motion): the "Page order" in `content.md`.
> - Explanation first: what a thing is comes before its demo or picture.
> - Write outcomes, names and numbers plainly. No wordplay in place of facts. No job-seeking wording, no weaknesses or caveats (unless Settings in `facts.md` say otherwise).
> - A fact usually lives in several places: the scene, the plain or all-facts view, `<noscript>`, meta description, `data-*` attributes, and counted phrases ("N projects", "N more"). Search for all of them.
> - A hand-built set inside a scene (levels, cards, stops, lamps, medals) is a copy of the fact too. Add the item if the set takes it without new art; otherwise say it was left out.
> - Do not edit inline `<script>` blocks: a Content-Security-Policy may pin their hash.
>
> Then load the changed part on desktop, phone and reduced motion, and check there are no console errors and nothing overflows. For a scene `arena/walk.js` cannot reach, write a short script in `arena/shots/<who>/`. Refresh `shot.png` only if the first screen changed.
