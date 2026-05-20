const NON_STANDARD_KEYWORDS = [
  "deluxe",
  "ultimate",
  "goty",
  "game of the year",
  "complete",
  "definitive",
  "legendary",
  "premium",
  "gold edition",
  "collector",
  "bundle",
  "season pass",
  "expansion",
  "upgrade",
  "digital deluxe",
  "director",
];

const STANDARD_EDITION_LABEL = "standard";

function isStandardEditionName(name) {
  if (!name) return false;
  const normalized = name.toLowerCase();
  return !NON_STANDARD_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

module.exports = {
  NON_STANDARD_KEYWORDS,
  STANDARD_EDITION_LABEL,
  isStandardEditionName,
};
