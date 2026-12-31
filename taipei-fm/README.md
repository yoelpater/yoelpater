# Taipei FM

A pocket radio and a late-night arcade for two cats in Taipei. Poyi, the fluffy white ragdoll, runs the drum machine. The orange tabby is a regular on the night court.

![Poyi at the drum machine](dist/art/poyi.webp)

## Run it

Serve `dist/` with any static HTTP server. From this directory you can run

```sh
python3 -m http.server 8080 --directory dist
```

Open [localhost on port 8080](http://localhost:8080). No install, bundler, API keys or backend required. Test with Node 22.12+ using `node --test tests/*.mjs`.

## Poyi and the 25th Hour

Tap the gold ticket or open [the direct route](http://localhost:8080/#25). At 23:59, Poyi catches a train that travels between days. The music starts with the first tap.

- Turn the railway pieces to connect A and B. Undo, Reset and Hint are available.
- Follow Mikan's lanterns by touch or with keys 1–5. Replay the phrase or enable Guide me. The melody is also shown visually.
- Swap stars by tapping pairs, dragging or using the keyboard. Untangle both skies. Hint suggests a swap.
- Choose a destination, make a personalized rail ticket and save its 2400 × 1128 PNG. The note is only used to draw the ticket in memory. Travel dates use Taipei time.
- Chapters lets you replay any unlocked stop or revisit collected tickets. Find all three endings to unlock the last broadcast. Sound, chapter progress and collected endings are saved locally under `taipei-fm.hour.v1`.

Use the left and right arrows to page through dialogue. Escape goes back. Leaving a puzzle resets its board. Returning to the radio resumes the previous track if it was playing, unless the sleep timer has expired.

![The Night Express](dist/hour/cover.webp)

## Radio

- Pick a scene or press Play. Seven tracks are available immediately and two more are hidden. The queue wraps to the beginning. Repeat loops one track. Shuffle keeps a history for Previous.
- Tap the heart on any track and use the Favorites tab in the queue to hear your picks.
- Tap Poyi to turn purring on or off. Try tapping the tabby, too.
- Blend rain, night insects, vinyl crackle and purring into the music. Lower music to zero for ambience alone. Play and Pause control the whole mix.
- Set a 1–180 minute timer to pause radio playback or hear a chime. Keep the tab open. A suspended browser can delay the timer.
- Cinema mode hides the player. Use the download icon to save the current illustration as a WebP wallpaper in your screen orientation. Tap the background or press Escape to return.
- On iPhone, use Share and Add to Home Screen in Safari. Playback and lock-screen behavior depend on browser support. Uncached assets need an internet connection.

## Poyi’s Arcade

Open the gamepad in the top bar. The music note controls the radio during games. The speaker controls the game effects. A game pauses when you leave the tab.

| Activity | How to play | Paw stamp |
| --- | --- | --- |
| Neon Rally | Drag or tap to meet the ball. ← → and A/D also work. Catch the ball off-center to aim wide. First to five wins. | Score 200 in a finished match |
| Rooftop Rush | Tap or press Space to jump over cones. Jump twice for extra height. Follow the golden notes and run 500 m to see the finale. | Reach 100 m in a finished run |
| Beat Studio | Pick a groove, tap the instrument names to audition them, edit pads and press Play. | Play a bar with sound |

Each tennis point scores 100, each return scores 5 and a win adds 50. Running scores one per meter, five per note and 25 per remaining heart at the finish. Collect all three stamps for a bonus track.

The drum machine in Poyi’s Place opens Beat Studio directly. The radio pauses during a session and resumes when you leave if it was playing. Three independent banks each store six eight-step rows and a tempo. The harmony follows a four-bar cycle. Remix creates a new pattern and Undo restores previous edits in the current session. WAV exports four bars of stereo 16-bit PCM with the sound tails wrapped to loop.

| Radio shortcut | Action |
| --- | --- |
| Space | Play or pause |
| N / P | Next or previous track |
| Left / Right | Seek 10 seconds |
| Up / Down | Adjust music volume |
| L / M | Favorite or mute |
| S / R | Shuffle or repeat |
| F / Escape | Toggle or exit cinema mode |
| A | Open the arcade |
| P or Escape during a game | Pause |

## Implementation

- `dist/app.js` handles playback, media keys, timers and dialogs. `dist/radio.js` contains the track catalog and queue logic. Original track indices are stable across upgrades.
- `dist/audio.js` mixes Web Audio loops with native audio. `dist/scene.js` maps the canvas effects and tap targets to separately composed portrait and landscape illustrations.
- `dist/arcade.js` loads each activity on demand. The two games in `dist/games/` draw their scenery and character sprites on canvas. `dist/studio.js` synthesizes its own instruments for playback and export.
- Favorites, radio settings, best scores, stamps and grooves stay in this browser's local storage under `taipei-fm.v1`, `taipei-fm.arcade.v1` and `taipei-fm.beats.v1`. Clearing site data resets them. No analytics.
- The radio music, ambient loops, cover art, scene illustrations, story score and final voice performance were AI-generated for this project. The purr is synthesized. The tracks were edited for level, gaps and fades. The illustrations show an imagined Taipei.
- The bundled Latin subsets of DM Sans and DM Mono use the SIL Open Font License. See `dist/fonts/` for the licenses.
