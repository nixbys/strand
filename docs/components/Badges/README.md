# Badges

Badges, layer chips, avatars, avatar groups, presence and collaborator cursors.

**The consumer provides** the text (one or two words) and, for hue-based items, a `--h` custom property set to a `hue-*` token.

- Badge tone is meaning, not decoration: success, warning, danger and info always carry a word. Never rely on color alone.
- Layer chips (`st-chip`) set Strand's four layers in mono caps; hue only distinguishes, the label names the layer.
- Avatar initials sit in `canvas` on a `hue-*` fill. Presence is a `success` dot with a `canvas` ring.
- Collaborator cursors (`st-cursor`) are an arrow and a pill with a first name in the collaborator's hue. They ease between positions in 600ms and never capture pointer events.
