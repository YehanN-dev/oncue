# OnCue

**You are 17 minutes behind. The keynote is protected. What can you cut?**

OnCue shows a host exactly where the programme can flex. In the sample event, a shorter coffee break saves 12 minutes and a tighter panel saves the remaining five. Every change is visible before you commit.

![OnCue showing the live keynote, running order and presenter notes](preview.png)

A local event console for a host managing a changing programme. Open index.html in Chrome or Edge. No account, external requests or build step required.

## Try a rehearsal

1. Pause the sample keynote. Simulate 17 minutes of delay. Review 12 minutes from the break and 5 from the panel. Apply or close without changing the event.
2. In Presenter, adjust the text and enter full screen. Space toggles playback when focus is outside a button. N advances and starts the next cue.
3. Select a row to edit it. Match minimum to duration to protect it. Moving a row uses its saved content, so save edits first.
4. Use the top right menu to export a JSON backup or start a new event. One active event is stored per browser origin. Keep a single controlling tab. Import resumes paused.
5. Analytics compares actuals with adjusted timings. Export CSV for a spreadsheet.

## Timing model

The planned finish is the scheduled start plus original durations. The projected finish adds recorded delays, completed actuals, the greater of elapsed time and current allocation, and adjusted future allocations. Starting late requires recording a delay. Pause freezes elapsed time. The show clock is independent of local wall time. Running timers continue across reloads.

Recovery is a greedy allocation in seconds, prioritising breaks, discussions, media and speeches in that order. Ties use programme order. Excess delay remains visible. Earlier completion can offset a delay. Undo restores the previous edit, including its clock anchor.

## Development

Use Node 22. Run node build.cjs after editing the source. Run node serve.cjs for a loopback preview on port 4174. Run node --test engine.test.cjs for scheduling tests. The optional node smoke.cjs check requires Playwright and Google Chrome. Icons are from Lucide, see Lucide-LICENSE.txt.

