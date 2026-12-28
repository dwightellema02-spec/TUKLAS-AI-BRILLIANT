/**
 * Lesson videos of the YouTube channel Math Isip (https://www.youtube.com/@MathIsip), in Tagalog, for the MATATAG curriculum.
 * Ids, titles and lengths were read from the channel itself on December 28, 2026.
 * They were matched to the lessons by topic. A Mathematics teacher has not watched them all yet: see docs/LESSON_VIDEOS.md.
 */
export interface MathIsipVideo {
  videoId: string;
  title: string;
  /** minutes:seconds */
  duration: string;
  grade: number;
  term: number;
  week: string;
  tags: string[];
}

const v = (videoId: string, title: string, duration: string, term: number, week: string, ...tags: string[]): MathIsipVideo => ({ videoId, title, duration, grade: 7, term, week, tags });
const inGrade = (grade: number, x: MathIsipVideo): MathIsipVideo => ({ ...x, grade });

export const MATH_ISIP_VIDEOS: MathIsipVideo[] = [
  v("ea30OYqlJS8", "Definition and Properties of a Polygon", "16:49", 1, "1", "polygon", "sides", "vertices"),
  v("dhOZ7Bg4QXc", "Classification, Name and Parts of a Polygon", "20:48", 1, "1-2", "polygon", "naming", "parts"),
  v("YrxFavYSiks", "Regular and Irregular Polygons", "9:13", 1, "1-2", "polygon", "regular", "irregular"),
  v("O-kpbzRTArY", "Polygon Short Quiz", "2:02", 1, "1-2", "polygon", "quiz"),
  v("0mw2ZRlxNQM", "How to Measure Angles Using a Protractor", "9:21", 1, "1", "angles", "protractor", "measuring"),
  v("hmmv9XtPPc0", "Drawing Angles Using a Protractor", "12:22", 1, "1", "angles", "protractor", "drawing"),
  v("jM084u-2e2k", "Describing Regular and Irregular Polygons", "13:41", 1, "1", "polygon", "regular", "irregular", "measuring"),
  v("yNOdp3hfYfk", "Drawing Triangles and Quadrilaterals", "11:30", 1, "1", "triangle", "quadrilateral", "drawing"),
  v("hlVgAIClhgM", "How to Draw a Regular Pentagon", "5:11", 1, "1", "polygon", "pentagon", "drawing", "compass"),
  v("g8Y_0BrWIlA", "Concave and Convex Polygons", "12:50", 1, "2", "polygon", "convex", "non-convex", "concave"),
  v("QXFU2-v0yXw", "Measuring Convex and Concave Polygons", "9:17", 1, "2", "polygon", "convex", "concave", "measuring"),
  v("Ac1FTMGBQoI", "Angle Pairs", "27:43", 1, "2", "angles", "complementary", "supplementary", "adjacent", "linear pair", "vertical"),
  v("M0dH6YwWzbg", "Interior and Exterior Angles in a Polygon", "19:04", 1, "3", "polygon", "interior angle", "exterior angle"),
  v("0KRMtjuJHg8", "Determining Measures of Angles of a Polygon", "24:06", 1, "3", "polygon", "angles", "number of sides"),
  v("xwEsbQ_sx7U", "Percentage Increase", "42:42", 1, "4", "percentage", "percent", "increase"),
  v("xxRPQ8cI9FQ", "Percentage Decrease", "24:20", 1, "4", "percentage", "percent", "decrease"),
  v("8q7Iy45ReZ8", "Discount and Sale Price: Solving Money Problems", "19:43", 1, "4", "percentage", "discount", "sale price", "money"),
  v("SGBIughMGDA", "Commission and Sales Tax: Solving Money Problems", "20:38", 1, "4-5", "percentage", "commission", "sales tax", "money"),
  v("ryili_70Et0", "Simple Interest: Solving Money Problems", "24:29", 1, "4-5", "percentage", "simple interest", "money"),
  v("VrX2fWUu_MM", "Creating a Financial Plan: Budget Pie Chart", "37:52", 1, "5", "financial plan", "budget", "money"),
  v("71ZGRMp6cK4", "Uses of Rates and Expressing Rates as Unit Rates", "16:24", 1, "6", "rate", "unit rate"),
  v("_Q7LzlTr3SM", "Solving Problems Involving Rates and Unit Rates", "17:51", 1, "6", "rate", "unit rate", "speed"),
  v("-8PmHV9nWsE", "Rational Numbers", "24:49", 1, "7", "rational numbers", "fractions", "decimals"),
  v("lz4d_qN4F4E", "Arranging Rational Numbers on a Number Line", "24:39", 1, "7", "rational numbers", "number line"),
  v("6XOjbFd02qA", "Addition and Subtraction of Rational Numbers", "28:26", 1, "8-9", "rational numbers", "fractions", "adding", "subtracting"),
  v("h5i06KlGL0Y", "Multiplication and Division of Rational Numbers", "22:18", 1, "8-9", "rational numbers", "fractions", "multiplying", "dividing"),
  v("q2CjXUIILzQ", "Perfect Square and Square Root", "21:52", 1, "10", "square root", "perfect square"),
  v("HF3SAdZud3Y", "Perfect Cube and Cube Root", "21:53", 1, "10", "cube root", "perfect cube"),
  v("dGUsI9g7wFQ", "Irrational Numbers", "17:06", 1, "10", "irrational numbers"),
  v("ymKvqkWTrVU", "Introduction to Integers", "21:41", 2, "9-10", "integers", "number line", "positive", "negative"),
  v("rRJsNeob8oo", "Absolute Value of Integers", "13:36", 3, "1", "integers", "absolute value"),
  v("gLQoEzKKTyQ", "Addition of Integers", "25:56", 3, "1", "integers", "adding"),
  v("Er79fRnUK24", "Subtraction of Integers", "24:36", 3, "1", "integers", "subtracting"),
  v("qZzQ6fm8jks", "Multiplication and Division of Integers", "16:31", 3, "2", "integers", "multiplying", "dividing"),
  // a few for the other grades of the teacher's search
  inGrade(8, v("i_BjgQ4qfGM", "Arithmetic Sequence", "23:49", 1, "9", "sequences", "arithmetic")),
  inGrade(8, v("PV32pufU-l0", "Geometric Sequence", "18:35", 1, "9", "sequences", "geometric")),
  inGrade(8, v("NnQ3OPt2XRo", "Slope and Intercept of Linear Equations", "24:26", 2, "8-9", "linear equations", "slope", "intercepts")),
  inGrade(8, v("uW90sDLcw1I", "Solving Systems of Linear Equations Algebraically", "37:36", 3, "2-4", "systems of equations", "elimination", "substitution")),
  inGrade(9, v("1laehTxWH3Y", "Solving Quadratic Equations", "30:59", 2, "9", "quadratic equations", "factoring", "quadratic formula")),
  inGrade(10, v("SLb44ys_mHY", "Solving Problems Involving Quadratic Functions", "30:44", 2, "5", "quadratic functions", "problems")),
];

/** Which video belongs to which daily lesson (key of the lesson in grade7-term1-days.ts). A review day without a video of its own has none. */
export const LESSON_VIDEO: Record<string, string> = {
  "g7t1-w1-d1": "ea30OYqlJS8", "g7t1-w1-d2": "YrxFavYSiks", "g7t1-w1-d3": "hlVgAIClhgM", "g7t1-w1-d4": "yNOdp3hfYfk",
  "g7t1-w2-d1": "g8Y_0BrWIlA", "g7t1-w2-d2": "Ac1FTMGBQoI", "g7t1-w2-d3": "Ac1FTMGBQoI", "g7t1-w2-d4": "QXFU2-v0yXw",
  "g7t1-w3-d1": "M0dH6YwWzbg", "g7t1-w3-d2": "M0dH6YwWzbg", "g7t1-w3-d3": "0KRMtjuJHg8", "g7t1-w3-d4": "0KRMtjuJHg8",
  "g7t1-w4-d1": "xwEsbQ_sx7U", "g7t1-w4-d2": "xwEsbQ_sx7U", "g7t1-w4-d3": "xxRPQ8cI9FQ", "g7t1-w4-d4": "xxRPQ8cI9FQ",
  "g7t1-w5-d1": "8q7Iy45ReZ8", "g7t1-w5-d2": "SGBIughMGDA", "g7t1-w5-d3": "ryili_70Et0", "g7t1-w5-d4": "VrX2fWUu_MM",
  "g7t1-w6-d1": "71ZGRMp6cK4", "g7t1-w6-d2": "71ZGRMp6cK4", "g7t1-w6-d3": "_Q7LzlTr3SM",
};

const minutes = (d: string) => { const [m, s] = d.split(":").map(Number); return Math.max(1, Math.round(m + s / 60)); };

/** The fields of a lesson's video record. */
export function videoRecord(videoId: string) {
  const it = MATH_ISIP_VIDEOS.find((x) => x.videoId === videoId);
  if (!it) throw new Error(`No Math Isip video ${videoId}`);
  return {
    type: "YOUTUBE" as const, title: it.title, url: `https://www.youtube.com/watch?v=${videoId}`, youtubeId: videoId, provider: "YOUTUBE", channelName: "Math Isip",
    thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`, duration: it.duration, status: "APPROVED", notes: `In Tagalog, about ${minutes(it.duration)} minutes.`,
  };
}
