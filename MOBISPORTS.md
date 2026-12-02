# MobiSports (testing)

Separate tennis rooms, 1–4 human players, automatic CPU filling, selectable individual/doubles format and editable per-character lineup (one or two characters per controller on a single team). Five CPU difficulties, three court surfaces, a connected external browser/Cast screen is required server-side before starting. Motion and touch controls, shot styles, deterministic ballistic segments, gravity, court bounce coefficients, net/out detection and server-authoritative timing. Three.js TV renderer with shadows, animated characters and court; Canvas fallback if WebGL is unavailable. The phone retains a lightweight controller. No quiz statistics or D1 changes. The old experimental rooms are reset when upgraded. Physical gesture accuracy, actual Chromecast and WebGL hardware performance still need real-device testing. This is arcade physics, not a rigid-body or full tennis simulator.

Visual polish: articulated capsule athletes, team rings, instanced crowd, court lighting, ball trail and shadow, follow-through and point celebrations, broadcast scoreboard, synthesized sound effects (TV may need user activation), and match statistics. Controller requests screen wake lock where available. Browser test selects the visible roster rather than hidden lineup options.

The server pauses the active match if the last external screen disconnects, and restores the clock with a short grace period on reconnect. TV graphics preload in the lobby.

Motion-only match controller; sensor permission and calibration in lobby. Serve uses two distinct gestures (upward toss, then swing at height). Real tennis scoring (0/15/30/40/AD, games, deciding tie-break for short/full sets). Reuses actual MobiQuiz avatar factory and photo masks, including outfits/species. Smoothed velocity and pose transitions. Real-device gesture tuning remains necessary.

First and second serve, double fault, pre-match controller readiness and continuous ball extrapolation through contact windows. CI sends synthetic API inputs; this does not establish real sensor performance.

Motion classification samples a short peak with weighted direction and compensates for that sample delay, rather than using only the first acceleration threshold crossing. No physical device testing performed.

Live TV presentation no longer displays the rally counter or repetitive return/quality banners. Contact-time trajectory stamps, continuous velocity through bounce and follow-through, a 65 ms presentation buffer with short late-packet correction, adaptive renderer resolution and less frequent shadow updates aim for smoother play. Device frame rate and perceived latency remain unmeasured.

Missed returns keep moving through the actual second bounce before awarding the point; bounce audio follows the presentation clock.

Court overhaul: air-drag and spin-curvature approximation, independent depth, front-player volley interception before the bounce, baseline fallback, CPU targeting, contact-time racket pose assist, and a closer camera. The authoritative simulation remains deterministic JavaScript; this avoids introducing a second source of truth.

Rapier 0.19.3 is lazily loaded on TV for non-scoring loose-ball collisions after a point, at 120 Hz with CCD, ground, net, posts and back walls. The deterministic server trajectory still decides legal shots and points; the optional module can fail without blocking gameplay. The separate Node test verifies a fast ball cannot tunnel through the court. No claim is made that the authoritative Worker runs Rapier.

Free training option: solo CPU, unlimited exchanges without a points or games scoreboard, CPU feeds the next ball. Impact and bounce audio is aligned with the TV presentation clock and uses short filtered noise/transients rather than beeps.

Browser regression checks the first actual Three.js rendered frame and Rapier initialization, not just the presence of the canvas. Canvas fallback remains available if a real device cannot run WebGL. This does not measure real TV frame rate or gesture fidelity.

Expanded gesture mapping: weighted 3-axis acceleration and rotation, direction/loft/depth/spin profiles, timing-dependent energy and placement, drop shots, higher lobs, diagonal service-box targeting and a high-energy fast serve with a distinct trail. Physical motion calibration still requires device testing.

Calibration records the gravity-axis sign when the controller is held sufficiently upright, assisting vertical gestures even when tilted. CPU rejected contacts now fall back to a missed return instead of repeatedly scheduling the same alarm.

Authoritative time-based player movement, limited speed and reach, mild rally fatigue, emergency stretches, CPU play styles, line tolerance and highlight capture. Plans are generated on strokes rather than writing 60 updates per second to storage.

TV follows the same authoritative player plans. Added lateral strides, reach animations, different winning/losing reactions, clay bounce marks, slow-motion last-shot highlights with a side camera (toggleable), voice scoring if speech synthesis exists, and differentiated controller vibration. Replays are brief and do not replay the entire match; the deciding point currently goes directly to results.

Authenticated, single-use short-lived controller tickets allow direct WebSocket hit messages with request acknowledgements, ping clock synchronization and HTTP fallback. Spectator sockets cannot submit hits. Browser regression includes an authenticated WebSocket return.

Separate per-account Sports durable-object profiles with idempotent match results, XP, wins, personal shot stats and recent results. Night and sunset arena lighting unlock at levels 3 and 5. Solo practice supports free, aim, power and serve drills. No D1 migrations or quiz-profile changes. Guest progression follows the guest account/session.

Net tape grazing slows the post-net flight and a legal clipped serve repeats without a point or consuming a first serve. Added court officials, audience reaction, a trophy results treatment, server-first score announcement and line-touch tests. The final celebration is a results screen rather than a fully animated handshake ceremony.

Sports creation/join loads the persisted contestant look and personality as well as clothing and photo. A short opening camera introduction plays before the first legal serve. Real-device gesture tuning and visual inspection remain necessary.

TV polish: adaptive native-or-higher rendering, 1440p pixel budget, improved camera and lighting. Serving starts outside the baseline and alternates service halves by point, with diagonal box validation. Toss uses a separate low-threshold detector; calibrated relative device orientation is sent at up to 20 Hz via authenticated controller sockets and used for cosmetic racket pose, without database writes or authority over hit results. Phone orientation is not absolute positional tracking.

Reliability pass: state polling advances overdue server events as a backup to Durable Object alarms, late CPU replies rebase the outgoing flight instead of immediately expiring it, and missing CPU deadlines fall back to normal point resolution. Wider hit acceptance, faster gesture rearming, automatic audio resume where supported, anatomically right-handed avatar racket default. Browser autoplay can still require activation.

Accessibility: slower 1.88s toss, ideal strike at 1000ms, ±650ms contact tolerance; serve-specific low threshold wrist-flick detection and legal diagonal/net assistance. Hand preference is stored in the lobby and fixed per avatar for the match, anatomical shoulder and contact offset are consistent. Rally hit acceptance is ±650ms (shorter for net intercepts and bounded by second bounce).
Beginner-friendly controls: slower 2.45 s toss, 1.9 s strike window, unstruck toss resets without scoring or consuming a serve, 750 ms rally tolerance, broader perfect timing, TV timing bar and haptic serve cue. Right-hand preference starts fresh, with grip aligned to the actual avatar palm and a matching visible wristband. Real-device validation is still required.

Browser synthetic sensor test explicitly emulates sensor availability and foreground visibility. A reloaded controller may reactivate its sensors in-match; ordinary gameplay remains entirely gesture based.

Handedness browser assertion now inspects the actual visible racket's parent shoulder, with arms ordered anatomically. Serve detector accepts very light wrist flicks and has bounded noise adaptation; browser sensor test uses an earlier gentle strike. Contact selection excludes shots after a second bounce.

Skill/audio pass: broad input acceptance remains, but timing has a narrow sweet spot, power/placement/spin depend on contact timing and measured acceleration/angular velocity, and wrist pitch changes shot class. TV shows timing cursor and shot grade. Four-second initial grip guide, stillness-gated calibration with live sensor readings and orientation diagram. Procedural stadium ambience, distinct strokes, bounce surface, net and applause on TV; no licensed audio files. Audio autoplay remains device dependent.

Club expansion: CPU rivals with named profiles, tactical placement from player positions and bounded opponent shot patterns, emergency reach for human strokes, doubles support coverage, shot telemetry and calculated km/h, pressure messages, point close-ups and individual round-robin tournaments for 3–4 participants (one-game fixtures, ranking by wins then point differential). Timing and shot variety drills, personal local competitive rating (not a global leaderboard). Match report maps the last 96 shots per side, while shot-type counters cover the whole match. Existing quiz data/routes unchanged. Real-device fun, movement fidelity and TV audio still need physical testing.

Three serve styles (flat, kick, slice), sideways spin affecting bounce, topspin/slice rebound and pace differences, crowd intensity scaling with rally and match pressure. A long simulated practice series checks finite server deadlines, successful strokes and bounded telemetry. Physical sensors and game feel must still be tested in person.

Opponent model also observes repeated early/late strokes and adjusts pace. Lobby gesture school advances by actual detected shot type. Tournament spectator integration is covered by browser smoke; public snapshots expose authoritative next event deadline for a 250ms polling watchdog (requests only when overdue or stale). No global ranking or physical full-body tracking.

Matt: one expert-only legendary CPU in an opposing free slot where possible, distinct bald/orange/goatee 3D character and roster icon, improved reach and tactical return reliability without ignoring physical bounds, legendary intro cue and +100 XP persistent Matt victory achievement. Other modes keep their avatar factory behavior.

December tuning: best-of 1/3/5/7 games (majority wins, old in-progress score objects retain legacy rules); 6-game legacy selections map to best of 7. Physical court boundaries remain regulation; wider visual apron, higher camera and slightly smaller avatars. Difficulty scales trajectory clock and contact window, not court geometry. Upright natural racket uses calibrated world axes when orientation sensors are available; fallback remains local acceleration. Layered procedural stereo Foley, not recorded samples. Chromecast reuses connected sessions automatically, or requests first-time device selection during create-room user gesture; browser restrictions prevent silent connection to a new device. Real-device verification remains necessary.

Competitive PvP: per-avatar vertical billboard showing live measured effort and individual contact timing, last actual shot power, and centre sweet spot. Shared server contact windows narrow with pace, with ramping rally speed and higher timing/placement penalties; very easy remains accessible. Phone long axis and face drive racket quaternion even when a swing misses, with a bounded acceleration-derived arm gesture and contact assist on valid shots. Sensor orientation cannot recover absolute arm position; animation is an approximation, not full positional tracking. TV falls back to Euler/local motion if orientation unavailable.

Natural grip refinement: calibrate facing the TV with the phone screen toward the body. Project the calibrated screen normal onto the horizontal court plane, estimate initial lateral impulse over a short window, reject opposite braking acceleration, and use angular racket-tip velocity only as secondary evidence. Pronation controls spin without steering natural lateral aim; forehand/backhand mirror anatomically by dominant hand. The gravity-only fallback removes gravity in the calibrated world frame when available. Sensor traces are synthetic; hand/arm position and real-device accuracy still require physical testing.
