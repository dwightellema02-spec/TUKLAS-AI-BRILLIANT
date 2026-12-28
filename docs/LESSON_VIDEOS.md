# Lesson videos (Math Isip)

The lessons play videos from the YouTube channel [Math Isip](https://www.youtube.com/@MathIsip), in Tagalog. They come from the channel's
[Grade 7 First Quarter playlist](https://www.youtube.com/playlist?list=PLBhkHGJ6jjmwqqmqboHfDfIpiPJLG8EdH). Titles and lengths were read from the channel on December 28, 2026.

**Please check first:** the videos were matched to the lessons by topic, from their titles. A Mathematics teacher should watch each one before the study.
Some videos are long, so a teacher may tell learners which part to watch.

| Lesson | Video | Length |
|---|---|---|
| Week 1, Day 1 | [Definition and Properties of a Polygon](https://www.youtube.com/watch?v=ea30OYqlJS8) | 16:49 |
| Week 1, Day 2 | [Regular and Irregular Polygons](https://www.youtube.com/watch?v=YrxFavYSiks) | 9:13 |
| Week 1, Day 3 | [How to Draw a Regular Pentagon](https://www.youtube.com/watch?v=hlVgAIClhgM) | 5:11 |
| Week 1, Day 4 | [Drawing Triangles and Quadrilaterals](https://www.youtube.com/watch?v=yNOdp3hfYfk) | 11:30 |
| Week 2, Day 1 | [Concave and Convex Polygons](https://www.youtube.com/watch?v=g8Y_0BrWIlA) | 12:50 |
| Week 2, Days 2 and 3 | [Angle Pairs](https://www.youtube.com/watch?v=Ac1FTMGBQoI) | 27:43 |
| Week 2, Day 4 (review) | [Measuring Convex and Concave Polygons](https://www.youtube.com/watch?v=QXFU2-v0yXw) | 9:17 |
| Week 3, Days 1 and 2 | [Interior and Exterior Angles in a Polygon](https://www.youtube.com/watch?v=M0dH6YwWzbg) | 19:04 |
| Week 3, Days 3 and 4 | [Determining Measures of Angles of a Polygon](https://www.youtube.com/watch?v=0KRMtjuJHg8) | 24:06 |
| Week 3, Day 5 (review) | none | |
| Week 4, Days 1 and 2 | [Percentage Increase](https://www.youtube.com/watch?v=xwEsbQ_sx7U) | 42:42 |
| Week 4, Days 3 and 4 | [Percentage Decrease](https://www.youtube.com/watch?v=xxRPQ8cI9FQ) | 24:20 |
| Week 5, Day 1 | [Discount and Sale Price](https://www.youtube.com/watch?v=8q7Iy45ReZ8) | 19:43 |
| Week 5, Day 2 | [Commission and Sales Tax](https://www.youtube.com/watch?v=SGBIughMGDA) | 20:38 |
| Week 5, Day 3 | [Simple Interest](https://www.youtube.com/watch?v=ryili_70Et0) | 24:29 |
| Week 5, Day 4 | [Creating a Financial Plan](https://www.youtube.com/watch?v=VrX2fWUu_MM) | 37:52 |
| Week 6, Days 1 and 2 | [Uses of Rates and Unit Rates](https://www.youtube.com/watch?v=71ZGRMp6cK4) | 16:24 |
| Week 6, Day 3 | [Solving Problems Involving Rates and Unit Rates](https://www.youtube.com/watch?v=_Q7LzlTr3SM) | 17:51 |
| Week 6, Day 4 (review) | none | |

The three sample lessons (without a database) play Introduction to Integers, Addition of Integers and Subtraction of Integers, also from Math Isip.

## How it works
* The list is in `src/lib/curriculum/math-isip-videos.ts`. The teacher's **Add Video** window searches the same list. It replaced 10 sample entries whose links did not open.
* `npm run seed:curriculum` adds the video of a lesson that has none. It never replaces a video that a teacher added. A database that already has the course needs this command once.
* A teacher changes a lesson's video in **Lessons > Edit > Videos and Files**.
* The videos stay on YouTube, so learners need the internet to watch them. The channel can remove or change a video at any time.
* Under each video, the lesson page names the channel that was saved with it.
