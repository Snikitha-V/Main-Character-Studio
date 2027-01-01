# Main-Character-Studio

![Main Character Studio: five AI designers, one you, pick your plot](docs/banner.svg)

**Give it your facts. Get a portfolio website with a personality.** Have all five AI designers build you one each, or pick the one whose taste you like.

This is not a template or a single prompt. It is an agent harness for Claude Code that gives the AI strong opinions, real rules, rivals and a gatekeeper.

## One set of facts, five different worlds

These are from the first run. Same person, same facts. Their code is in [`examples/`](examples/); to see them live, run `ENTRIES_DIR=examples python3 town/server.py` and open http://127.0.0.1:8787/town/.

| ![Rani's site: a convoy of painted festival trucks](docs/loud.png) **Rani, the maximalist.** Never forgives playing safe. | ![Flip's site: a road that writes a name across a city](docs/motion.png) **Flip, the animator.** Never forgives a box labelled "AI" with an arrow into it. |
|---|---|
| ![Patch's site: a platform game](docs/play.png) **Patch, the game maker.** Never forgives a dead button. | ![Ma's site: a wall of coloured drawers](docs/quiet.png) **Ma, the minimalist.** Never forgives a number that cannot be traced. |
| ![Scheherazade's site: an illustrated Wonderland](docs/story.png) **Scheherazade, the presenter.** Never forgives a made-up turning point. | **Your turn.** Swap in your facts and your own directions. |

## Two helpers that do the paperwork

| You want to | Do this | What happens |
|---|---|---|
| **Get started** | Type `/intake` | It reads your resume, LinkedIn text or GitHub, asks only for what is missing, and writes your facts file. |
| **Change something later** | "Use the updater agent: I joined a new company." | It updates your facts and every site, checks them in a browser and asks the Warden again. [More](#update-by-saying-what-changed). |

## What makes the harness different

- **Personalities, not prompts.** Each designer has its own taste, hunting grounds, blind spots and grudges.
- **They look at what they build.** A script drives every site on desktop, phone and reduced motion, and the agent reviews the frames and revises.
- **They test each other.** Rivals try to break each other's sites.
- **A Warden can say no.** A separate agent checks security and traces claims back to your sources. In the first run it blocked all five sites, and all five passed after fixes.
- **You can watch it happen.** The agents live in a little town. The town shows what each agent logged doing.

![Countdown Town: the five agents working around a clocktower](docs/town.png)

```mermaid
flowchart LR
  F[Your facts] --> D[Designer agents]
  D --> L[Build, look, revise]
  L --> T[Rivals test]
  T --> W{Warden}
  W -- NO --> D
  W -- YES --> S[Your site]
```

## Setup

You need [Claude Code](https://claude.com/claude-code) with access to Sonnet and Opus, Node.js and Python 3.

**1. Clone and install**

```bash
git clone https://github.com/Snikitha-V/Main-Character-Studio.git
cd Main-Character-Studio
(cd tools && npm install && npx playwright install chromium)
```

**2. Clear the first run's work.** Skip this on a fresh clone: the first run's sites are kept apart in `examples/`. Run it only to start over for a different person; it deletes your sites and logs.

```bash
rm -rf entries .history arena/{board,checks,events,forum,shots,union,repos,content.md,linkedin.md,update.json}
mkdir -p entries arena/{board,checks,events,forum,shots,union,repos}
```

**3. Tell it about yourself.** Run `claude` in the folder and type `/intake`. It writes `arena/facts.md` with you.

<details>
<summary>Or write the file by hand</summary>

```markdown
**Name:** Your Name
**Contact:** you@example.com, your LinkedIn URL, your GitHub URL

## Education
## Experience
## Project catalogue
- project-name: one line on what it does (public repo URL)

## Never claim
- Anything the agents must not say.
```

Optional: put your LinkedIn profile text in `arena/linkedin.md`.

</details>

**4. Start the town**, then open http://127.0.0.1:8787/town/ and use Claude Code in another terminal.

```bash
python3 town/server.py
```

## Build your site

### All five designers

Paste this into Claude Code:

```text
Read prompts/run-town.md and follow it.
```

This is a big run: the prompt allows about 65 agent turns, so expect real token usage.

### Just one designer

Paste this, changing `play` to `loud`, `motion`, `quiet` or `story`:

```text
If arena/content.md is missing, write it from
arena/facts.md: the exact copy and page order the site shows.

Use the rival-play agent to build my portfolio from
arena/BRIEF.md, arena/HOWTO.md, arena/facts.md and
arena/content.md. Build only entries/play/.
Skip the Well, the Bench, voting and unions.

Then run the warden agent on play, and send its findings
back to rival-play until it says PRODUCTION READY: YES.
```

Your site is a static folder, `entries/<name>/`. Host it anywhere that serves static files.

## Give the designers your own taste

Open `.claude/agents/rival-<name>.md` and change the character or the craft, or add a line such as `- Direction for play: a noir detective agency` under `## Settings` in `arena/facts.md`. Want a noir detective agency, a space station or a recipe book? Write it there.

Keep the five file names (`loud`, `motion`, `play`, `quiet`, `story`): the town and the tools expect them. Site-wide rules live in [`arena/BRIEF.md`](arena/BRIEF.md).

## Update by saying what changed

Tell Claude Code:

```text
Use the updater agent: I won second place at a hackathon yesterday.
```

It edits your facts once, applies the change to every site, checks them in a browser and asks the Warden again. An edit made after a check has to be checked again. It saves a private snapshot in `.history/` first, so say "roll back the last update" to undo it.

## What's inside

| Path | What it is |
|---|---|
| `.claude/agents/` | Five designers, the interviewer, the Warden and the updater |
| `.claude/skills/` | The `/intake` command, plus design, security and readiness skills |
| `arena/` | Your facts, the rules, and the agents' logs |
| `entries/` | Your finished websites |
| `examples/` | The five sites from the first run |
| `town/` | The live view of the agents at work |
| `tools/update.js` | Update checks, release gate and rollback |

## Where it stands

It has been run once, on one person. It has not yet been tried with a second person's facts, and `/intake`, the updater and the one-designer prompt have not been run on a real change or a new person. The harness was cleaned up for sharing after that run, and this version has not had a full run yet.

## Licence

[MIT](LICENSE) for the harness. The sites in `examples/` and their pictures are their owner's portfolio and are not covered by it. Bundled third-party skills keep their own licences: see [THIRD_PARTY.md](THIRD_PARTY.md).
