# Interactive home office

The homepage opens on a full-width, illustrated home-office homelab. Four equipment rack banks sit between a parts and repair bench on the left and a gaming/workstation setup on the right. A central console and small printer table connect the scene. The room has visible service slack and cable runs so it reads as a residential lab. The hardware artwork draws on familiar HPE, Dell PowerEdge, Supermicro, Cisco, UPS, desktop and small-form-factor designs; it is illustrative, not a verified inventory of equipment Sub owns.

Sub's character is an original stylized derivative of supplied photo references. Original photographs are not included in the site. The room artwork and character atlas are generated assets under `dist/assets/homelab/`; generation provenance is recorded in [HOMELAB-ARTWORK-V3.md](research/HOMELAB-ARTWORK-V3.md).

## Visitor controls

- Focus or point at devices to inspect simulated status, activity and related repair details.
- **Choose an incident** selects a repair story; additional selections queue during an active story.
- **Auto incidents** turns automatic story selection on or off.
- **Pause** freezes the room. Reduced-motion and quiet settings are respected; **Next step** advances one repair step.
- **Traffic** shows or hides animated network paths.
- **Sound** is off initially and adds restrained room ambience and alert cues when enabled.
- **Detail view** enlarges the room. Phones can pan the enlarged view while retaining a whole-room mode.
- **Console** opens the illustrated management feed and a simulated command interface. It never runs commands or connects to real machines.
- **Reset** restores healthy simulated status and room lighting.

The parts bench, printer, character and console also have small discoverable interactions.

## Simulated repair stories

The scene models redundant PSU failure, storage drive failure, fiber loss and failover, cellular backup, GPU airflow alerts, mains interruption, memory exhaustion, full storage, application recovery, and a workstation spill. Story progress drives device lights, traffic, service status, console messages, character action and lighting. Stories can be selected by visitors or cycled automatically; rear-service view is uncommon during automatic play.

During a rear PSU repair, the room turns to expose the rear panels and the website applies a temporary dark service-lighting override. The override preserves the visitor's selected theme, including a theme change made during the repair, and releases when recovery finishes or the scene is left.

## Themes and motion

The site provides Dark, Light and Dusk themes and can follow the visitor's desktop setting. Dusk is stored as `evening` for compatibility. An additional theme has not been selected. The theme picker uses the circular ink-reveal transition documented in [INK-BLEED.md](research/INK-BLEED.md).

The animation stops while hidden or offscreen and respects reduced-motion settings. The room uses generated image planes, CSS 3D transforms, character sprites and canvas effects. It is not a full 3D model, real management dashboard or live connection to Sub's infrastructure. The equipment readings and repair cases are illustrative simulation states. The separately linked radio and owner analytics dashboard are utility pages, not part of the homelab simulation.

## Implementation map

| File | Responsibility |
| --- | --- |
| `dist/index.html`, `dist/homelab.css` | Home composition, room styling, controls and accessible dialogs |
| `dist/homelab.js` | Interactions, animation lifecycle, sound, terminal and theme coordination |
| `dist/homelab-model.js` | Incident state, targeting, queue, service health and recovery |
| `dist/homelab-layout.js` | Front/rear device bounds and character coordinates |
| `dist/homelab-effects.js` | Device lights, network packets, drive rings and screen graphics |
| `dist/homelab-actor.js` | Character poses, chair movement and lightweight physical interactions |
| `dist/theme.js` | Theme preference, ink reveal and temporary scene overrides |

Screen content is projected into measured monitor surfaces while retaining their illustrated bezels. If the source room image changes, those screen surfaces need to be measured again. The site keeps an in-memory drawing cadence for the screen effects so animation can pause when not needed.
