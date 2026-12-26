---
name: team-review
description: Use before calling any change to the game finished, or asking the owner to try or merge it. Runs an independent review, then a monitor that checks the reviewer didn't cut corners.
---
# Team review

Three separate jobs. Nobody checks their own work.

| Job | Who | Does | Never does |
|---|---|---|---|
| Builder | you, this thread | builds, tests, fixes | reviews its own work |
| Reviewer | `work-reviewer`, Opus 5.6 | checks the work | edits the work |
| Monitor | `review-monitor`, Opus 5.5 | checks how the reviewer worked | reviews the work |

Skip it for changes the player can't notice, such as notes or comments.

## Steps

1. **Commit.** The review compares two commits, so commit first. Base is where this piece of work started.
2. **Start `work-reviewer`** with: the owner's request, quoted; the finish line; base and head; your summary, labelled "builder's claims". Don't tell it what you expect it to find or what to go easy on. Note its agent id. If the work has parts that don't touch each other, such as three fighters, start one reviewer for each part at the same time, and act on each report as it comes. Each gets its own monitor and its own round in the record.
3. **Start `review-monitor`** once the report is in, with: the reviewer's agent id; this session's id (`echo $CLAUDE_CODE_REMOTE_SESSION_ID`); base and head. Nothing else: it reads the brief and the report from the record, so nobody can tidy them first. Always a new monitor.
4. **Act on it:**
   - Monitor says REDO: start a new reviewer with the monitor's "what to redo" added, then a new monitor. At most 2 redos.
   - Monitor says UNVERIFIED: treat the review as not done, and say so to the owner.
   - Monitor says SOUND and reviewer says FIX: fix the findings, commit, and go back to step 2 for the new changes. At most 3 rounds.
   - SOUND and PASS: done.
   - Out of rounds: stop, and show the owner the best version and what is still open.
5. **Record every round** in `.claude/reviews/<date>-<short-name>.json` on the same branch, including failed ones. Never rewrite an old round.

If the reviewer or monitor isn't in your list of agents, your session or your branch is probably older than these files. Merge `main` into your branch and look again. If they still aren't listed, ask the project's coordinator to open a new thread that reviews your commits with this skill. Until that is done, say the review did not happen. Don't play the part yourself.

## Record

```json
{
  "work": "what was built, in plain words",
  "team": "combat | art | levels | other",
  "session": "this session's id",
  "base": "commit", "head": "commit",
  "rounds": [
    {
      "at": "2026-12-26T16:40:00Z",
      "reviewer": {"agent": "id", "model": "claude-opus-5-6", "verdict": "PASS | FIX", "findings": 0, "not_checked": ["..."]},
      "monitor": {"agent": "id", "model": "claude-opus-5-5", "verdict": "SOUND | REDO | UNVERIFIED", "cut_corners": ["..."]}
    }
  ],
  "outcome": "passed | stopped"
}
```

## Telling the owner

Two lines: the reviewer's verdict with anything still open, and the monitor's verdict. If either is missing, say that first.
