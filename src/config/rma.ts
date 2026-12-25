/**
 * Phase 52: Rapid Mathematics Assessment (RMA) settings.
 *
 * The official classification is stored exactly as the school recorded it; the platform never computes or changes it.
 * KNOWN_RMA_LEVELS lists the five classification labels used in RMA reports, lowest first, so the platform can put them in order.
 * A record that uses another label (for example a school's own wording) is still accepted as written: it then counts in the class
 * summary under that label, and the learner's starting point falls back to the score (or to the usual default when there is none).
 *
 * The starting-point tiers and percentage cut-offs below are Tuklas's OWN design rule for how much support to give a learner who
 * has not practised yet. They are not DepEd's classification bands and are never shown as a proficiency level.
 */

export const RMA_PERIODS = ["BOSY", "EOSY"] as const;
export type RmaPeriodCode = (typeof RMA_PERIODS)[number];

export const RMA_PERIOD_LABEL: Record<RmaPeriodCode, string> = {
  BOSY: "Beginning of School Year (BOSY)",
  EOSY: "End of School Year (EOSY)",
};

/** Lowest first. */
export const KNOWN_RMA_LEVELS = ["Not Proficient", "Low Proficient", "Nearly Proficient", "Proficient", "Highly Proficient"] as const;
export type KnownRmaLevel = (typeof KNOWN_RMA_LEVELS)[number];

/** How much support a learner gets before the platform has enough of their own practice to adapt to. */
export type RmaSupportTier = "NEEDS_SUPPORT" | "DEVELOPING" | "ON_TRACK";

export const RMA_CONFIG = {
  /** an RMA test longer than this is treated as a typing mistake */
  maxItems: 200,
  maxNotesLength: 300,
  maxLevelLength: 40,
  maxFocusCompetencies: 50,
  /** Tuklas rule: a score below this percentage starts with the most support (used only when the record has no known classification) */
  needsSupportBelowPercent: 50,
  /** Tuklas rule: a score from this percentage starts at a medium level (used only when the record has no known classification) */
  onTrackFromPercent: 75,
  /** the official classification decides the tier whenever it is one of the known labels */
  levelTier: {
    "Not Proficient": "NEEDS_SUPPORT",
    "Low Proficient": "NEEDS_SUPPORT",
    "Nearly Proficient": "DEVELOPING",
    Proficient: "ON_TRACK",
    "Highly Proficient": "ON_TRACK",
  } as Record<KnownRmaLevel, RmaSupportTier>,
  /** the question difficulty a learner starts at, per tier, until their own practice takes over */
  tierStartDifficulty: {
    NEEDS_SUPPORT: "EASY",
    DEVELOPING: "EASY",
    ON_TRACK: "MEDIUM",
  } as Record<RmaSupportTier, "EASY" | "MEDIUM" | "HARD">,
};
