# Short-form (TikTok, Reels, Shorts, X)

## Spec

- 1080×1920, 60 fps, H.264 CRF 16, yuv420p, AAC 320k, mastered to −12 LUFS
  and ≤ −1 dBTP. One file serves every platform.
- Length 25–35 s. A loop-friendly last frame helps, but don't contort the
  story for it.
- No burned-in captions of the narration. The few-word hits are design, and
  the platform caption carries the context.

## Safe zones (1080×1920)

| Zone | Covered by | Keep clear of |
|---|---|---|
| Bottom 380 px | Caption, username, music ticker | Anything important |
| Right 120 px | Like / comment / share rail | Text and key numbers |
| Top 250 px | Tabs, search, Live | Titles (put them at y ≥ 270) |

`SAFE` in `src/theme.ts` holds these values. Check every frame in a contact
sheet against them.

## Hooks

- **The first 2 s carry the subject signal.** A viewer must know who this is
  for and why to stay. A history hook with no finance signal loses a finance
  audience, so pair it with the subject at once ("Sparta never fought alone. /
  Neither does Nvidia.").
- **Strong opens:**
  - the payoff number plus a question;
  - a real alarming fact on screen (a red risk card at 92%);
  - a pattern that is clearly about to break.
- **The hook is complete at frame 0, with no typing in.** The pre-roll holds
  exactly the song-time-0 frame, so playback never flashes or retypes.
- **Answer the hook** on screen before the mark. An unanswered question feels
  like an ad.

## Covers

Feeds pick a frame or let you upload one. Render a separate cover still with
the strongest frame: usually the hook, or the payoff number over its context.
On X, the ~0.3 s pre-roll is what the feed shows as the preview.

## Captions (the post text, not the video)

- **Template:** the story in two sentences, the exact number with its date,
  what the account does, a link in bio, and 4–5 hashtags.
- **On X, one cashtag per post** (X rejects two). Keep posts ≤ 200 characters
  and put the link in the reply.
- If the subject has moved since the film's data, say when the number
  happened ("at the Jun 2026 peak"); never imply it is current.
- A disclaimer, if the subject calls for one, goes once at the end of the
  caption and on the end card.

## Testing what works

Change one variable per comparison, so the numbers say something:

| Variable | Example |
|---|---|
| Subject | Same format, different companies or sectors |
| Style | Chart film vs story or metaphor film |
| Feature shown | Feature A's page vs feature B's page |
| Hook | Same film, a different cold open |

- **Read at 48 h:** share of viewers past 3 s (hook), average watch %,
  completion, profile visits, link clicks, UTM sessions, and signups by
  landing page.
- **Decide:** the winner gets the next slots, and the loser gets one recut
  before it is dropped.
- **Tag each film's link with UTMs:**
  `utm_source=<platform>&utm_medium=social&utm_campaign=video-<slug>`.
