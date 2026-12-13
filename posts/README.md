# NURO posts — concept: «نور على الفكرة»

**Concept:** نورو = نور. Every post is a dark field with one beam of light; the light reveals only part of one giant Arabic word, the rest stays in shadow. The post's message is what the light lands on.

**Decisive move:** the headline word at architectural scale (≈400px), cropped off the edges, lit by a single beam. One idea, one light, one word.

**System**
- Format: 4:5, 1080×1350 (Instagram feed).
- Palette: ink `#0d0c0b`, shadow word `#262320`, light `#f3e6cf`, glow `#ffcf8a`. Nothing else.
- Type: Alexandria 900 (the big word), IBM Plex Sans Arabic 600/400 (the two-line message), Alexandria 300 for the NURO mark.
- Layout: big word in the middle third; message bottom-right (RTL reading end); mark bottom-left.
- Vary per post: the word, the beam angle and where the light source sits.

**Build:** `node posts/build.js` → `posts/out/*.png`. Add a post by adding an entry to `POSTS` (word, top, beam polygon, two lines; optional size/right).
