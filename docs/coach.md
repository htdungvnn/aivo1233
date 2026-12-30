# AIVO AI Coach — Camera Workout Feature Specification

**Status:** Implementation-ready design specification (not an implementation report)  
**Scope:** AI Coach camera workout screen, rep counting, posture feedback, manual fallback, session lifecycle, persistence, Web/Mobile integration.  
**UI source of truth:** User-provided Stitch HTML, titled `AIVO — AI Coach Camera Workout`. Preserve its visual hierarchy, palette, labels, and shared bottom navigation. Do not redesign it.

## 1. Goal and boundaries

Build an exercise session that uses on-device camera pose tracking to count repetitions and provide concise, timely technique cues. The user must be able to finish a workout without camera access using manual logging. Share workout data and API contracts across Web and Mobile, while keeping camera and inference adapters platform-specific.

### In scope
- Camera preview, pose skeleton overlay, exercise name/set, elapsed session timer, reps/target, form feedback.
- Pause/resume, stop, flip camera, camera on/off with manual fallback, voice on/off, next exercise.
- Exercise-specific rep state machines, confidence checks, feedback throttling, session/event persistence and recovery.
- Permission, unsupported device, tracking loss, offline, and accessibility states.

### Platform scope (approved decision)
- **Mobile (Expo + React Native):** full AI Coach — on-device camera pose tracking (MediaPipe Pose Landmarker, offline), auto rep counting, posture feedback.
- **Web (React + Vite):** manual logging only — no realtime pose tracking, no camera auto-count. Camera preview may be shown for form self-check but does not drive rep counting. All rep increments are `source: manual`.
- Shared contracts (`packages/contracts`, `packages/coach-core`) remain platform-agnostic; pose runtime lives only in `apps/mobile`.

### Out of scope for first release
- Medical diagnosis, injury-risk certification, autonomous weight selection, guaranteed technique correctness.
- Uploading continuous camera video to backend; recording/storing video by default.
- Arbitrary exercise recognition. Only explicitly supported, configured exercises get automatic counting (mobile only).
- Nutrition voice logging. The `Voice` control here is optional **spoken workout cues**, not voice input for meal logging.

## 2. Design mapping: Stitch UI → behavior

| UI element / HTML ID | Required behavior | State / edge cases |
|---|---|---|
| `camera-layer` | Live camera stream behind HUD; pose overlay aligned with displayed video | No static demo photo in production; permission denial routes to manual mode |
| `pose-skeleton` | Draw current detected joints and bones in video coordinates | Hide or dim on low confidence; do not use hard-coded SVG joint positions |
| `exercise-name` | Active exercise display name | Driven by workout plan/session, not hard-coded cycle |
| `exercise-set` | `Set X of Y · AI Tracking` or `Manual Logging` / `Tracking Lost` | Reflect current mode and set |
| `session-timer` | Monotonic elapsed active workout time, `mm:ss` (allow `hh:mm:ss`) | Paused time excluded; recover from persisted timestamps |
| `rep-count` | Confirmed reps in current set, e.g. `8 / 12` | No double count; manual increments only when active and within target unless override is explicitly enabled |
| `form-feedback` | Short contextual cue with severity and accessible announcement | Never present certainty unsupported by pose confidence |
| `btn-pause` | Pause/resume timer and counting | Paused frames cannot count reps |
| `btn-stop` | Confirmation sheet: save & finish / discard / cancel | No silent loss; idempotent finish |
| `btn-switch-cam` | Switch available front/rear camera | Reinitialize tracking and transform; disable if unavailable |
| `btn-cam-toggle` | Stop camera tracks and enter manual mode; restore on permission success | Manual reps remain in same set, with source tagged `manual` |
| `manual-rep-btn` | Add one manual rep | Disabled on pause, stopped session or completed set; undo action recommended |
| `btn-voice` | Mute/unmute text-to-speech cues | Respect device silent/accessibility settings; visual feedback remains |
| `btn-next` | Confirm incomplete set if needed; save current exercise progress; move to next scheduled item | Never cycle to first exercise after last; show finish state |
| Shared `BottomNavBar` | Keep Stitch visual component | During active workout, navigation prompts save/leave; safe-area insets and control bar must not overlap |

**Visual constraints:** Dark surface `#111317`, orange accent `#ff6b00`, orange text/accent `#ffb693`, blue angle indicator `#9ccaff`, Manrope headings, Inter body, translucent HUD cards. Maintain mobile full-screen camera-first composition. Account for notches, browser chrome, and reduced motion. The original sample's fixed `viewBox="0 0 390 844"` and `pb-20` are prototypes, not responsive production geometry.

## 3. User flow

1. **Enter AI Coach:** Load selected workout and exercise configuration; check camera support, permission, model readiness and battery/performance capability. Show clear setup guidance for full body visibility, lighting and camera placement.
2. **Start / resume session:** Create or restore a persisted session. Set `activeExerciseIndex`, `setIndex`, target reps and active timer. Show camera preview only after permission.
3. **Calibrate:** Confirm minimum visible required joints and a stable starting position for several consecutive frames. Display `Position your full body in frame` until ready.
4. **Track:** Estimate pose locally, smooth landmarks, classify phase, count a rep only on a valid complete movement cycle, and surface measured cues with confidence gating.
5. **Set complete:** Freeze count at target, persist completion, then offer rest timer and next set or exercise. Do not automatically skip without user action unless explicitly configured.
6. **Manual fallback:** Stop camera and inference; allow manual rep entry, undo, and normal set completion. Switching back to camera recalibrates without resetting existing reps.
7. **Pause / stop:** Pause all counting and elapsed active time. Stop opens a confirmation. Finish stores summary; discard is explicit and reversible only if product supports recovery.
8. **Exit / recover:** Warn on navigation with an active session; on relaunch, restore server/local state and reconcile queued events.

## 4. State model and invariants

```ts
type SessionStatus = 'idle' | 'preparing' | 'active' | 'paused' | 'completed' | 'discarded';
type TrackingMode = 'camera' | 'manual';
type TrackingStatus = 'initializing' | 'calibrating' | 'tracking' | 'lost' | 'unavailable';
type RepSource = 'pose' | 'manual';
type FormSeverity = 'positive' | 'tip' | 'warning';

interface CoachRuntimeState {
  sessionId: string;
  status: SessionStatus;
  mode: TrackingMode;
  trackingStatus: TrackingStatus;
  exerciseId: string;
  exerciseIndex: number;
  setIndex: number;
  setCount: number;
  repCount: number;
  targetReps: number;
  cameraFacing: 'user' | 'environment';
  voiceEnabled: boolean;
  elapsedActiveMs: number;
  latestFeedback?: { code: string; message: string; severity: FormSeverity; confidence: number };
}
```

**Invariants**
- Rep increments only when `status === active`; a single completed movement cycle creates at most one pose rep.
- Never count when required landmarks are missing, confidence is below the exercise threshold, or tracking is lost.
- Switching camera/mode does not reset reps or active elapsed time.
- Every confirmed rep has a unique event ID and source; retries do not duplicate it.
- `repCount` is derived from accepted rep events, not independently trusted client and server counters.
- A completed/discarded session is terminal; changes require a dedicated correction workflow.
- No pose landmarks, photos, or video leave the device by default.

## 5. Pose tracking architecture

### Pipeline

`Camera adapter → frame sampling → on-device pose estimator → normalized landmarks → temporal smoothing → exercise evaluator → rep state machine + feedback rules → HUD/TTS → event queue → API`

**Implementation choice:** Define a `PoseEstimator` interface implemented **only by Mobile** (MediaPipe Pose Landmarker, offline). Web does not implement pose tracking; it uses manual mode exclusively. Validate model licensing, package compatibility, device support and benchmark performance before locking the dependency. Never make cloud LLM calls per video frame.

```ts
interface PoseEstimator {
  initialize(): Promise<void>;
  estimate(frame: CameraFrame): Promise<PoseFrame>;
  dispose(): Promise<void>;
}
interface PoseFrame {
  timestampMs: number;
  landmarks: Array<{ name: string; x: number; y: number; z?: number; visibility: number }>;
  inferenceMs: number;
}
interface ExerciseEvaluator {
  evaluate(frame: PoseFrame, previous: EvaluatorState, config: ExercisePoseConfig): Evaluation;
}
interface Evaluation {
  nextState: EvaluatorState;
  repCompleted: boolean;
  confidence: number;
  feedback?: { code: string; message: string; severity: FormSeverity };
}
```

- Keep inference off the UI thread when supported; process latest frame only and drop stale frames.
- Target an initial **15 FPS analysis** on supported devices, with adaptive downshift to 10 FPS under sustained load. These are acceptance targets to benchmark, not claims of current performance.
- Normalize landmarks against the **actual rendered video crop**, aspect ratio, mirror setting and device orientation; draw joints over corresponding pixels.
- Use temporal filtering, hysteresis and a short stable-frame requirement to avoid jitter. Calibration is required after camera flip, orientation change, or prolonged tracking loss.
- Require visibility of exercise-specific landmarks; use configurable confidence thresholds (initial tuning baseline: 0.65) and verify against test clips.
- When pose tracking fails for >2 seconds, stop automatic counting and show `Tracking lost · Reposition camera`; after recovery recalibrate. Offer manual mode, not fabricated reps.

### Exercise-specific first-release rules

| Exercise | Landmarks and phase signal | Count rule | Example cue |
|---|---|---|---|
| Barbell Squat | Hips, knees, ankles, shoulders; knee flexion and hip descent | Stable standing → controlled descent → sufficient depth → stable standing | `Keep chest up`; `Lower with control` |
| Romanian Deadlift | Shoulders, hips, knees, ankles; hip hinge with relatively stable knee flexion | Stable upright → hinge threshold → return upright | `Hinge at hips`; `Keep spine neutral` only if measurement supports it |
| Overhead Press | Shoulders, elbows, wrists, hips; arm extension and wrist-over-shoulder position | Start rack position → overhead extension → controlled return | `Brace core`; `Reach full extension` |

**Important:** A 2D camera cannot reliably measure all joint angles or certify spinal neutrality. Define camera-angle requirements per exercise, expose `insufficient_view` when not observable, and avoid false assurance. Angle `92°` in the sample is decorative until computed from detected joints.

### Rep state machine (per exercise)

`not_ready → start_position → eccentric → end_range → concentric → start_position (emit 1 rep)`

Transitions require angle/range thresholds, direction, minimum dwell and a minimum full-cycle duration. Tune per exercise and camera viewpoint using labeled recordings. Discard incomplete cycles and reset safely after tracking loss; do not award a rep merely because an angle crossed one threshold. Optional undo/correction must emit an auditable event rather than editing history silently.

## 6. Feedback and voice

- Feedback priority: `tracking/visibility warning > safety-oriented technique warning > useful correction > positive reinforcement`.
- Use deterministic, exercise-specific rules for immediate cues; optional LLM can summarize **structured** completed-set metrics asynchronously, not analyze raw frames or make time-critical counting decisions.
- Rate-limit spoken feedback to avoid chatter (initial target: at most one cue every 5 seconds, except critical tracking-state announcements). Deduplicate repeated cues and avoid talking over pause/stop interactions.
- TTS is optional, user-controllable, localized and must not block counting. If muted, text and accessible status remain.
- Use calibrated wording: `Try keeping your chest lifted` rather than `Your form is perfect`.

## 7. Data model and shared contracts

Use existing AIVO conventions and shared contract package. Names below are proposed logical entities, not a mandate to rename existing tables.

### Entities

- `WorkoutSession`: `id`, `userId`, `workoutPlanId?`, `status`, `startedAt`, `endedAt?`, `elapsedActiveMs`, `clientSessionKey`, `createdAt`, `updatedAt`.
- `WorkoutExercise`: `id`, `sessionId`, `exerciseId`, `order`, `targetSets`, `status`.
- `WorkoutSet`: `id`, `workoutExerciseId`, `setIndex`, `targetReps`, `status`, `startedAt`, `completedAt?`.
- `WorkoutRepEvent`: `id` (idempotency key), `setId`, `source`, `occurredAt`, `accepted`, `correctionOf?`, `confidence?`, `metricsSummary?`.
- `WorkoutFeedbackEvent` (optional): `id`, `setId`, `code`, `severity`, `occurredAt`; store only if needed for history/analytics and consented.
- `ExercisePoseConfig`: `exerciseId`, `supportedViews`, `requiredLandmarks`, `thresholds`, `stateMachineVersion`, `cueRulesVersion`.

### API proposal

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/workout-sessions` | Create/resume with client idempotency key |
| `GET` | `/api/workout-sessions/:id` | Retrieve session, exercises, sets, counts |
| `POST` | `/api/workout-sessions/:id/events` | Append rep/set/pause/resume/mode/correction events idempotently |
| `POST` | `/api/workout-sessions/:id/finish` | Finalize and return summary |
| `POST` | `/api/workout-sessions/:id/discard` | Explicit discard |
| `GET` | `/api/exercises/:id/pose-config` | Versioned exercise evaluation configuration |

Follow established authentication, authorization, validation, error-envelope and versioning patterns. Every session route must verify ownership; server must validate transitions, deduplicate event IDs, and reject edits to terminal sessions. Rate-limit event ingestion. The backend receives rep summaries/events, not a live video feed.

**Sample event payload**

```json
{
  "eventId": "uuid-v4",
  "type": "rep.completed",
  "setId": "set-id",
  "occurredAt": "2026-12-30T06:00:00Z",
  "source": "pose",
  "confidence": 0.91,
  "evaluatorVersion": "squat-v1"
}
```

Store timestamps in UTC; use a stable clock for on-device elapsed time. Offline queue events locally and replay in order with the same IDs. Resolve authoritative counts from accepted events after reconnect; surface conflicts instead of silently losing reps.

## 8. Frontend module boundaries

```text
packages/
  contracts/                 # session/event/config schemas shared by Web and Mobile
  coach-core/                # pure TS state machines, exercise evaluators, timer, feedback rules
apps/
  api/                       # authenticated session/event/config endpoints
  web/                       # manual-only HUD, no pose runtime, no auto-count
  mobile/                    # native camera adapter, MediaPipe Pose Landmarker (offline), HUD
```

Adapt names to the actual repository structure after inspection. Keep `coach-core` free of DOM, React Native, browser camera and network dependencies. Platform layers own camera permission, lifecycle, TTS and background/foreground handling. No duplicate business rules across clients.

## 9. States, errors and accessibility

- **Permission denied:** explain how to grant permission; offer `Use Manual Mode` immediately.
- **No camera / unsupported model:** manual mode remains functional; disable Flip when no alternative lens.
- **Camera busy / interruption:** release resources, pause tracking, preserve reps and session.
- **Poor visibility / low light:** specific repositioning hint, not generic positive form feedback.
- **Device overheats / low FPS:** reduce inference rate or enter manual fallback; no silent inaccurate counting.
- **Offline:** workout continues locally; display unsynced status; retry with idempotent events.
- **App backgrounded:** stop camera and pose inference; pause session by default; require explicit resume.
- **Accessibility:** 44×44 CSS-pixel minimum touch targets, screen-reader labels for icon buttons, non-color-only feedback, reduced-motion support, contrast checks, captions/text for all TTS cues.
- **Privacy:** explicit camera permission, local inference, no default video storage/upload, clear retention policy for event metadata, account deletion handling.

## 10. Acceptance criteria

### UI and control behavior
- [ ] Mobile screen matches Stitch layout and theme; no overlapping HUD/control bar/bottom navigation at common viewport sizes and safe areas.
- [ ] Camera preview is live; pose skeleton follows actual joints with correct mirror/crop transforms (mobile only).
- [ ] Pause stops active timer and rep counting; resume does not create phantom reps.
- [ ] Camera Off immediately releases tracks and enters manual mode; Camera On requests permission and recalibrates.
- [ ] Manual `+1` persists with source `manual`; undo/correction is available; count does not reset when toggling camera.
- [ ] Flip changes camera when supported and recalibrates; unsupported control is disabled with explanation.
- [ ] Voice toggle affects TTS only, not visual feedback or rep logic.
- [ ] Next follows the actual workout plan and handles incomplete sets and final exercise without looping.
- [ ] Stop prompts to finish/discard/cancel; accidental navigation does not silently drop session.
- [ ] Web supports manual logging end-to-end without camera permission or pose model; no auto-count on Web.

### Counting and data correctness
- [ ] Unit tests cover all phase transitions, jitter near thresholds, partial reps, repeated frames, missing joints and pause/resume.
- [ ] Fixture-based tests cover front/rear camera mirroring, portrait/landscape and tracking recovery.
- [ ] No rep increments during paused, lost-tracking or terminal states.
- [ ] Duplicate event replay produces exactly one accepted rep; offline sync preserves order.
- [ ] API rejects cross-user session access and invalid state transitions.
- [ ] Manual mode works without camera permission and without pose model initialization.
- [ ] Instrument and report rep precision/recall and false positives per supported exercise on a consented, varied evaluation dataset. Set release thresholds after baseline measurements, not by guesswork.

### Performance / quality gates (initial targets to validate)
- [ ] Analysis pipeline aims for 15 FPS on representative supported devices, with graceful degradation.
- [ ] HUD remains responsive while inference runs; no unbounded frame queue.
- [ ] Camera and inference resources are released on stop, manual switch and backgrounding.
- [ ] Feedback remains usable without sound and on low-end devices.

## 11. Implementation slices for coding agent

1. **Contracts + core:** Inspect existing workout/auth/shared packages; add session state, event schemas, pure timer and rep state machine with tests.
2. **Backend persistence:** Add migrations and authenticated idempotent event endpoints; tests for authorization, retries, terminal states and recovery.
3. **Camera runtime:** Implement Web/Mobile camera adapters and pose estimator integration, overlay coordinate mapping, calibration and fallback.
4. **Exercise evaluators:** Implement and fixture-test squat, Romanian deadlift and overhead press; add versioned config and confidence gating.
5. **Stitch UI wiring:** Bind all provided HTML controls to real state, remove demo values, implement safe-area layout, confirmation sheets and rest/finish flow.
6. **Voice + resilience:** Add TTS, offline queue, lifecycle cleanup, analytics/privacy checks, accessibility and performance benchmarks.
7. **End-to-end verification:** Test on representative Web and Mobile devices, verify shared API behavior, fix CI and open feature PR following repository protections.

**Coding-agent instruction:** Treat approved Stitch UI as visual source of truth. Do not change unrelated features. Inspect repository conventions before choosing dependencies or paths. Work in a focused feature branch, run relevant tests/CI, and submit a PR; do not bypass required checks or branch protection. Report implemented vs mocked vs unverified behavior separately.

## 12. Known gaps in the provided HTML prototype

1. `camera-layer` contains a static image, not `getUserMedia` or a native camera preview.
2. `pose-skeleton` has hard-coded joint coordinates and an illustrative `92°` angle, not inferred pose.
3. The timer initializes at 252 seconds while the initial HUD displays `06:05`; timer and UI disagree until the first tick.
4. Pause toggles only the timer; other actions remain available and manual reps can still increment.
5. Stop and Flip have no handlers; Next cycles three hard-coded exercises and resets reps without persistence.
6. Voice only toggles an icon; no TTS is implemented.
7. Camera toggle hides/shows demo layers but does not request permission, stop media tracks or handle failures.
8. Manual mode does not update the `AI Tracking` set label; no undo, set completion, save or recovery exists.
9. The skeleton coordinates and navigation spacing are not robust to varying screen sizes and safe areas.
10. No authenticated API, event idempotency, real workout plan, analytics or tests are present in the sample.

**Definition of done:** The screen is not complete merely because it resembles the HTML. It is complete only when real pose-based tracking, manual fallback, session persistence, lifecycle/error handling and shared Web/Mobile contracts pass the acceptance criteria above.
