# Taipei FM

A little music player about the hours between work and home. Choose a scene to start the track that goes with it. Each scene has a landscape and a portrait illustration, with subtle weather and lights drawn on a canvas. Try saying hello to the cat.

![The rooftop at sunset](dist/art/golden.webp)

## Run it

Serve `dist/` from any HTTP static file server. For example, from this directory run

```sh
python3 -m http.server 8080 --directory dist
```

Open [localhost on port 8080](http://localhost:8080). There is no package installation, build, API key or backend. Run the tests with Node 22.12+ using `node --test tests/*.mjs`.

## Listening

- Pick a scene or press Play. The end of the queue wraps to the beginning. Repeat loops one track. Shuffle keeps a history for Previous.
- Tap the heart, then open the queue and choose Favorites to play just the tracks you saved.
- Mix rain, summer insects and vinyl crackle into the music, or set music to zero for ambience alone. Each layer follows playback.
- Set a 1–180 minute timer. Let it pause playback or leave the music on and hear a chime. Keep the tab open. A suspended browser can delay timers until the tab wakes up.
- Cinema mode hides the controls. Tap the background or press Escape to return. Reduced motion follows the device setting.
- On iPhone, use Share and Add to Home Screen in Safari. Playback and lock-screen controls depend on browser support. An internet connection is needed for assets that are not cached.

| Keyboard | Action |
| --- | --- |
| Space | Play or pause |
| N / P | Next or previous track |
| Left / Right | Seek 10 seconds |
| Up / Down | Adjust music volume |
| L / M | Favorite or mute |
| S / R | Shuffle or repeat |
| F / Escape | Toggle or exit cinema mode |

## How it works

- `dist/app.js` handles playback, media keys, timer and dialogs.
- `dist/radio.js` contains the track catalog and queue logic. `dist/audio.js` mixes short Web Audio loops with a native audio player.
- `dist/scene.js` maps the canvas effects and cat interaction to the artwork. `dist/icons.js` holds the controls and custom pixel lettering.
- Favorites, queue settings, the last scene, mix and timer preferences stay in this browser's local storage under `taipei-fm.v1`. No listening history is sent to an analytics service.
- All music, ambience and scene illustrations were AI-generated for this project. The instrumental tracks were edited for level, gaps and fades, and the ambience was looped with crossfades. The artwork is a fictionalized view of Taipei.
- The bundled Latin subsets of DM Sans and DM Mono use the SIL Open Font License. See `dist/fonts/` for the licenses.
