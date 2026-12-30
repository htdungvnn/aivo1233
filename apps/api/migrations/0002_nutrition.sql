-- AIVO nutrition schema (SQLite / D1), slice 1b
-- Depends on 0001_better_auth.sql ("user" table).

CREATE TABLE IF NOT EXISTS "user_health_state" (
  "userId" TEXT PRIMARY KEY NOT NULL,
  "age" INTEGER,
  "sex" TEXT CHECK ("sex" IN ('male','female')),
  "heightCm" REAL,
  "weightKg" REAL,
  "activityLevel" TEXT CHECK ("activityLevel" IN ('sedentary','light','moderate','active','very_active')),
  "goal" TEXT CHECK ("goal" IN ('fat_loss','maintenance','muscle_gain')),
  "dietaryPreferences" TEXT NOT NULL DEFAULT '[]',
  "allergies" TEXT NOT NULL DEFAULT '[]',
  "excludedFoods" TEXT NOT NULL DEFAULT '[]',
  "medicalConditions" TEXT NOT NULL DEFAULT '[]',
  "currentEnergyLevel" TEXT CHECK ("currentEnergyLevel" IN ('low','normal','high')),
  "currentIntakeKcal" INTEGER,
  "currentIntakeProteinG" REAL,
  "currentIntakeCarbsG" REAL,
  "currentIntakeFatG" REAL,
  "lastMealOccurredAt" TEXT,
  "locale" TEXT NOT NULL DEFAULT 'vi',
  "region" TEXT NOT NULL DEFAULT 'VN',
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "nutrition_targets" (
  "userId" TEXT NOT NULL,
  "effectiveFromDate" TEXT NOT NULL,
  "caloriesKcal" INTEGER NOT NULL,
  "proteinG" REAL NOT NULL,
  "carbsG" REAL NOT NULL,
  "fatG" REAL NOT NULL,
  "source" TEXT NOT NULL CHECK ("source" IN ('health_state_sync','user_entered','onboarding')),
  "updatedAt" TEXT NOT NULL,
  PRIMARY KEY ("userId", "effectiveFromDate"),
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "user_intake_events" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL,
  "mealLogId" TEXT NOT NULL,
  "deltaKcal" INTEGER NOT NULL,
  "deltaProteinG" REAL NOT NULL,
  "deltaCarbsG" REAL NOT NULL,
  "deltaFatG" REAL NOT NULL,
  "occurredAt" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "meal_plans" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL,
  "localDate" TEXT NOT NULL,
  "timezone" TEXT NOT NULL,
  "status" TEXT NOT NULL CHECK ("status" IN ('suggested','active','archived')),
  "origin" TEXT NOT NULL CHECK ("origin" IN ('ai','user')),
  "modelId" TEXT,
  "promptVersion" TEXT,
  "version" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "planned_meals" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "planId" TEXT NOT NULL,
  "type" TEXT NOT NULL CHECK ("type" IN ('breakfast','lunch','snack','dinner','other')),
  "scheduledLocalTime" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "items" TEXT NOT NULL DEFAULT '[]',
  "origin" TEXT NOT NULL CHECK ("origin" IN ('ai','user')),
  "confirmationState" TEXT NOT NULL CHECK ("confirmationState" IN ('pending','confirmed','edited')),
  "skippedAt" TEXT,
  FOREIGN KEY ("planId") REFERENCES "meal_plans"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "food_references" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "brand" TEXT,
  "source" TEXT NOT NULL,
  "servingUnit" TEXT NOT NULL,
  "servingGrams" REAL,
  "nutritionJson" TEXT NOT NULL DEFAULT '{}',
  "userId" TEXT,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS "meal_logs" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL,
  "plannedMealId" TEXT,
  "substituted" INTEGER NOT NULL DEFAULT 0,
  "mealType" TEXT NOT NULL CHECK ("mealType" IN ('breakfast','lunch','snack','dinner','other')),
  "occurredAt" TEXT NOT NULL,
  "localDate" TEXT NOT NULL,
  "timezone" TEXT NOT NULL,
  "status" TEXT NOT NULL CHECK ("status" IN ('confirmed','deleted')),
  "origin" TEXT NOT NULL CHECK ("origin" IN ('manual','search','photo_ai')),
  "items" TEXT NOT NULL DEFAULT '[]',
  "totals" TEXT NOT NULL DEFAULT '{}',
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  "version" INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE,
  FOREIGN KEY ("plannedMealId") REFERENCES "planned_meals"("id") ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS "analysis_drafts" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL,
  "modality" TEXT NOT NULL DEFAULT 'photo',
  "state" TEXT NOT NULL CHECK ("state" IN ('pending','ready','failed','confirmed','discarded','expired')),
  "candidateItems" TEXT NOT NULL DEFAULT '[]',
  "confidence" REAL,
  "imageObjectKey" TEXT,
  "expiresAt" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL,
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "idempotency_records" (
  "userId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "route" TEXT NOT NULL,
  "requestHash" TEXT NOT NULL,
  "responseBody" TEXT NOT NULL,
  "statusCode" INTEGER NOT NULL,
  "expiresAt" TEXT NOT NULL,
  "createdAt" TEXT NOT NULL,
  PRIMARY KEY ("userId", "key"),
  FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS "idx_user_health_state_updated" ON "user_health_state"("updatedAt");
CREATE INDEX IF NOT EXISTS "idx_nutrition_targets_user" ON "nutrition_targets"("userId");
CREATE INDEX IF NOT EXISTS "idx_user_intake_events_user" ON "user_intake_events"("userId","occurredAt");
CREATE INDEX IF NOT EXISTS "idx_meal_plans_user_date" ON "meal_plans"("userId","localDate");
CREATE INDEX IF NOT EXISTS "idx_meal_plans_user_status" ON "meal_plans"("userId","status");
CREATE INDEX IF NOT EXISTS "idx_planned_meals_plan" ON "planned_meals"("planId");
CREATE INDEX IF NOT EXISTS "idx_food_references_user" ON "food_references"("userId");
CREATE INDEX IF NOT EXISTS "idx_meal_logs_user_date" ON "meal_logs"("userId","localDate");
CREATE INDEX IF NOT EXISTS "idx_meal_logs_status" ON "meal_logs"("userId","status");
CREATE INDEX IF NOT EXISTS "idx_analysis_drafts_user" ON "analysis_drafts"("userId","state");
CREATE INDEX IF NOT EXISTS "idx_idempotency_expires" ON "idempotency_records"("expiresAt");
