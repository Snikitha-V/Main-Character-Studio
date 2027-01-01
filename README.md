<div align="center">

# 🎬 Main Character Studio

**A Claude Code agent harness where five rival agents build your portfolio website, a Warden fact-checks it, and updates can be rolled back.**

### Five AI designers walk into a town. Each is set to build your portfolio. Then they judge each other.

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Runs in Claude Code](https://img.shields.io/badge/runs%20in-Claude%20Code-d97757)
![Node.js 18+](https://img.shields.io/badge/node-18%2B-339933)
![Python 3](https://img.shields.io/badge/python-3-3776ab)

![The town before any site is built](docs/town.png)

*The town on day zero: five empty shop windows, waiting.*

</div>

Main Character Studio is a set of agents, skills and rules for [Claude Code](https://claude.com/claude-code). You answer a few questions and point it at your public repos. Five designers with very different tastes each design a website about you, test each other's work and argue over which is best, while you watch them walk around a small animated town.

> [!IMPORTANT]
> **Made for developers with public code, and hungry for tokens.** Read [Cost](#-cost) before you start.

## 🖼️ Example sites

Five sites built with the setup this template came from, over several rounds of the owner's feedback. Some of that work ran on Opus. They are not the output of a run of the packaged template.

| [🌺 Riot Rani](examples/loud/) | [🎬 Flip](examples/motion/) | [🎮 Patch](examples/play/) |
|:---:|:---:|:---:|
| [![Maximalist site](examples/loud/shot.png)](examples/loud/) | [![Animated site](examples/motion/shot.png)](examples/motion/) | [![Game site](examples/play/shot.png)](examples/play/) |
| **[🫖 Ma](examples/quiet/)** | **[📖 Scheherazade](examples/story/)** | |
| [![Minimal site](examples/quiet/shot.png)](examples/quiet/) | [![Story site](examples/story/shot.png)](examples/story/) | |

Open them live on your machine (needs only Python 3):

```bash
git clone https://github.com/Snikitha-V/Main-Character-Studio.git
cd Main-Character-Studio
ENTRIES_DIR=examples python3 town/server.py
```

Go to <http://127.0.0.1:8787/town/> and click a lit window in Gallery Street.

## 🗺️ How it works

```mermaid
flowchart TD
    you([You]) --> interviewer["🎤 Interviewer<br/>asks plain questions"]
    interviewer --> facts[("Your facts<br/>and public repos")]
    facts --> town
    subgraph town["🏙️ Five rivals in the town"]
        direction LR
        build[Research and build] --> test[Test each other] --> vote[Argue and vote]
    end
    town --> pick{"You pick<br/>and tweak"}
    pick --> warden["🏮 Warden<br/>release gate"]
    warden -- "NO-SHIP: owner fixes" --> pick
    warden -- SHIP --> host([You host it])
    host -- "“I won a hackathon”" --> updater["🔄 Updater<br/>changes every site"]
    updater --> warden
```

## 🎭 The cast

| Who | Role | Cannot stand |
|---|---|---|
| 🌺 **Riot Rani** | the maximalist | playing safe |
| 🎬 **Flip** | the animator | a box labelled "AI" with an arrow into it |
| 🎮 **Patch** | the game maker | a dead button |
| 🫖 **Ma** | the minimalist | a number that cannot be traced |
| 📖 **Scheherazade** | the presenter | a made-up turning point |
| 🎤 **Interviewer** | fills in your facts | making things up |
| 🏮 **Warden** | security and fact gate, never votes | an untraceable claim |
| 🔄 **Updater** | carries your news to every site | leaving one site behind |

## ✨ What makes it different

**⚔️ Rivals, not variations.** Each designer has a character, a craft and a blind spot. They test and security-check a neighbour's site, then take sides. Nobody may vote for their own.

**🔍 A gate that asks "where is that shown?"** The Warden is instructed to trace every factual sentence on a site to your facts or your code, to hunt for leaked data and unsafe scripts, and to answer SHIP or NO-SHIP.

**🗣️ News in one sentence.** Say what changed. The updater is set up to record it once, apply it to each site and ask the Warden again. "Roll back the last update" undoes it.

**🔒 Your material stays out of git.** Facts, sites, screenshots and cloned repos are ignored by default, so a normal push does not publish them.

## 🚀 Quick start

You need Claude Code, Node.js 18 or newer, Python 3 and git. It was built on macOS; Linux is untested.

```bash
git clone https://github.com/Snikitha-V/Main-Character-Studio.git
cd Main-Character-Studio
(cd tools && npm ci && npx playwright install chromium)
claude --agent interviewer      # step 1: say hello
```

Then:

| Step | Do this |
|---|---|
| **1. Interview** | Answer, skip, or point it at a résumé (put it in `private/`) and repos. Confirm the summary, then exit. |
| **2. Build** | Start `claude`, paste [`prompts/run-town.md`](prompts/run-town.md), set your turn cap. Watch at <http://127.0.0.1:8787/town/>. |
| **3. Tweak** | Talk to one designer with [`prompts/tweak-site.md`](prompts/tweak-site.md). |
| **4. Audit** | Paste [`prompts/release-audit.md`](prompts/release-audit.md) before publishing. |
| **5. Update** | [`prompts/update.md`](prompts/update.md): `Update my portfolio: …` or `Roll back the last update`. |

Prefer typing? Copy each `arena/*.example.md` without the `.example` and fill it in. Your public repos go in `arena/repos/` as shallow clones (`git clone --depth 1`).

Each finished site is a static folder in `entries/<name>/`. Host it where you like. Nothing is deployed for you.

## 💸 Cost

Five agents design, build, screenshot, review and revise. **This uses a lot of tokens.** You need a paid Claude plan or API credit, a full run can hit your plan's usage limit, and an API bill can be large. Set the turn cap in the run prompt. Each agent file names its model (Sonnet for the designers, interviewer and updater; Opus for the Warden), so change them if you like.

## 🔒 Good to know

- Claude Code will ask you to approve commands and the browser tool in `.mcp.json`, which downloads `@playwright/mcp` with `npx`.
- The town server listens on your machine only. Set `TOWN_PORT` for another port.
- **Git does not back up your work.** Updates keep their own local history in `.history/`, which is never pushed. Copy `arena/*.md` and `entries/` somewhere safe. `git clean -x` would delete them; `git add -f` would publish them.
- Sites differ on every run. The checks do not cover real phones, Safari, Firefox or screen readers, so look for yourself.

## 🧪 Where this stands

This template was extracted from the setup that built the example sites. The packaged version is new.

| Tried on the packaged template | Not yet tried |
|---|---|
| Town loads from a fresh clone, no sites | A full five-designer run |
| Update checks, gate and rollback, with stub sites | A real Warden audit |
| Interviewer, with made-up answers and a made-up résumé | A real updater-agent run, Linux |

Found something broken? Open an issue.

## 📦 What is inside

| Path | What |
|---|---|
| `examples/` | the five example sites |
| `.claude/agents/` | interviewer, five rivals, Warden, updater |
| `.claude/skills/` | seven third-party design and review skills |
| `arena/` | the town's rules, blank forms and screenshot script |
| `town/` | the animated town viewer |
| `tools/update.js` | snapshot, check, gate and rollback for updates |
| `prompts/` | what to paste, in order |

## 📜 Licence

[MIT](LICENSE) for the template. **The sites in `examples/` are their owner's personal portfolio: their text, art and design are not covered by it.** Their fonts keep the OFL licences stored beside them. The bundled skills are other people's work under MIT or Apache 2.0, with thanks: see [THIRD_PARTY.md](THIRD_PARTY.md).
