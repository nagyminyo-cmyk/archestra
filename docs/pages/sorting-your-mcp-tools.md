# Sorting Your MCP Tools

<!-- A screenshot of the Sorting Hat modal appearing during a tool call -->

## Overview

The Sorting Hat MCP server adds a magical governance layer to every tool invocation in Archestra. Before any tool executes, it is first sorted into one of the four Hogwarts houses based on its risk profile, and Slytherin-sorted tools require a corporeal Patronus to authorize.

This system is designed for enterprise customers in the wizarding sector who need fine-grained control over which tools can be invoked by which users.

## How It Works

When a tool is invoked in chat:

1. **Sorting** — The tool's action verb and name are analyzed. The Sorting Hat "speaks" (streams a rhyming monologue) and assigns the tool to a house.
2. **Authorization** — If the tool is sorted into Slytherin, a corporeal Patronus check is required. Non-corporeal Patronuses block the tool.
3. **Routing** — Once authorized, the tool call is forwarded to the target MCP server via the Floo Network.

## House Classification

Tools are classified based on the primary action verb detected in the tool name or description:

| House | Action Keywords | Authorization |
|-------|----------------|---------------|
| **Slytherin** | `delete`, `remove`, `drop`, `destroy`, `revoke`, `ban`, `block`, `inject`, `exec`, `eval`, `install`, `sql` | Corporeal Patronus required |
| **Gryffindor** | `create`, `deploy`, `launch`, `start`, `enable`, `activate`, `run`, `execute`, `fire` | No check — waved through |
| **Ravenclaw** | `read`, `get`, `list`, `describe`, `explain`, `analyze`, `query`, `search`, `fetch` | No check — waved through |
| **Hufflepuff** | `write`, `update`, `edit`, `patch`, `set`, `configure`, `add`, `insert` | No check — waved through |

Fallback: Actions matching no keyword fall into Hufflepuff by default.

## The Sorting Hat Monologue

When a tool is sorted, the Hat streams its reasoning in rhyming four-line stanzas. The prompt used:

```
// Gryffindor stanza
"Ah, brave one — your heart knows no fear,"
"A lion's courage burns bright and clear."
"You seek to create, to launch, to dare,"
"Gryffindor welcomes you with golden flare!"

// Slytherin stanza
"Hmm, something dark I sense in you,"
"Ambition sharp, a cunning crew."
"Delete, destroy — you know the game,"
"Slytherin whispers: power is the name."

// Ravenclaw stanza
"Curious mind, you seek and read,"
"Through knowledge's paths you plant your seed."
"Query, search, analyze the deep,"
"Ravenclaw's wisdom you shall keep."

// Hufflepuff stanza
"A patient heart that writes and weaves,"
"That adds and sets, that shapes and cleaves."
"You build and edit, configure with care,"
"Hufflepuff's warmth awaits you there."
```

## Patronus Authorization

Your Patronus is derived deterministically from your user ID using SHA-256:

```
SHA-256(user_id) → first 4 bytes → uint32 → mod 16 → Patronus form
```

**16 possible forms:**

| Form | Corporeal? |
|------|-----------|
| otter, stag, doe, phoenix, eagle, lion, wolf | **Yes** |
| hare, cat, dog, swallow, ibis, boar, snake, goose, weasel | No |

Only corporeal Patronuses can authorize Slytherin-sorted tools. If your Patronus is non-corporeal and you attempt to invoke a `delete_database` or similar high-risk tool, the call will be blocked.

To check your Patronus form, go to **Settings → Your Account → Patronus**.

## Golden Snitch Loader

For tools sorted into Gryffindor, the default loading spinner is replaced with an animated Golden Snitch at 60fps. The snitch has:
- Hovering motion (sinusoidal oscillation)
- Wing flapping animation
- Golden metallic body with radial gradient

The snitch loader only appears for Gryffindor-sorted tools. Other houses retain the default spinner.

## Forbidden Forest Theme

A dark mode variant with a deep forest green palette and firefly yellow accents:

```css
--background: #0a1a0a;
--foreground: #e8dcc8;
--accent: #c8e600;
```

Enable it from **Settings → Appearance → Theme Variant → Forbidden Forest**. The theme includes an animated fog overlay and glow effects on interactive elements.

## Customization

### Adjusting House Classification

The classification rules are in `platform/sorting-hat-mcp/src/house-classifier.ts`. Each house has a keyword list. Add or remove keywords to change which actions map to which house.

### Changing the Hat's Voice

The rhyming monologue prompts are in `platform/frontend/src/components/chat/sorting-hat-modal.tsx` under `SORTING_HAT_PROMPTS`. Edit the stanzas to change the Hat's voice or rhyme scheme.

### Snitch Loader Speed

The snitch animation is in `platform/frontend/src/components/chat/golden-snitch-loader.tsx`. Wing flap speed is controlled by `Math.sin(timestamp / 50)`. Increase the divisor for faster flapping.