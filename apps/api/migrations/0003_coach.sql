-- AIVO AI Coach schema (SQLite / D1), slice 2
-- Depends on 0001_better_auth.sql ("user" table).

CREATE TABLE IF NOT EXISTS "workout_sessions" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL,
  "workoutPlanId" TEXT,
  "status" TEXT NOT NULL CHECK ("status" IN ('idle','preparing','active','paused','completed','discarded')),
  "startedAt" TEXT NOT NULL,
  "endedAt" TEXT,
  "elapsedActiveMs" INTEGER NOT NULL DEFAULT 0,
  "clientSessionKey" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "workout_exercises" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "sessionId" TEXT NOT NULL,
  "exerciseId" TEXT NOT NULL,
  "orderIndex" INTEGER NOT NULL,
  "targetSets" INTEGER NOT NULL,
  "status" TEXT NOT NULL,
  FOREIGN KEY ("sessionId") REFERENCES "workout_sessions"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "workout_sets" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "workoutExerciseId" TEXT NOT NULL,
  "setIndex" INTEGER NOT NULL,
  "targetReps" INTEGER NOT NULL,
  "status" TEXT NOT NULL,
  "startedAt" TEXT NOT NULL,
  "completedAt" TEXT,
  FOREIGN KEY ("workoutExerciseId") REFERENCES "workout_exercises"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "workout_rep_events" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "setId" TEXT NOT NULL,
  "source" TEXT NOT NULL CHECK ("source" IN ('pose','manual')),
  "occurredAt" TEXT NOT NULL,
  "accepted" INTEGER NOT NULL DEFAULT 0,
  "correctionOf" TEXT,
  "confidence" REAL,
  "metricsSummary" TEXT,
  FOREIGN KEY ("setId") REFERENCES "workout_sets"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "workout_feedback_events" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "setId" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "severity" TEXT NOT NULL,
  "occurredAt" TEXT NOT NULL,
  FOREIGN KEY ("setId") REFERENCES "workout_sets"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "exercise_pose_configs" (
  "exerciseId" TEXT PRIMARY KEY NOT NULL,
  "supportedViews" TEXT NOT NULL DEFAULT '[]',
  "requiredLandmarks" TEXT NOT NULL DEFAULT '[]',
  "thresholds" TEXT NOT NULL DEFAULT '{}',
  "stateMachineVersion" TEXT NOT NULL,
  "cueRulesVersion" TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "idx_workout_sessions_user_clientkey" ON "workout_sessions"("userId","clientSessionKey");
CREATE INDEX IF NOT EXISTS "idx_workout_exercises_session" ON "workout_exercises"("sessionId");
CREATE INDEX IF NOT EXISTS "idx_workout_sets_exercise" ON "workout_sets"("workoutExerciseId");
CREATE INDEX IF NOT EXISTS "idx_workout_rep_events_set" ON "workout_rep_events"("setId");
CREATE INDEX IF NOT EXISTS "idx_workout_feedback_events_set" ON "workout_feedback_events"("setId");