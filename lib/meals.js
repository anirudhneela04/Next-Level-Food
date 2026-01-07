import { S3 } from "@aws-sdk/client-s3";

import fs from "node:fs";

import sql from "better-sqlite3";
import slugify from "slugify";
import xss from "xss";

const s3 = new S3({
  region: 'us-east-1'
});

const db = sql("meals.db");

export async function getMeals() {
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // throw new Error('Loading meals failed...')
  return db.prepare("select * from meals").all();
}

export function getMeal(slug) {
  return db.prepare("SELECT * FROM meals WHERE slug = ?").get(slug);
}

export async function saveMeal(meal) {
  meal.slug = slugify(meal.title, { lower: true });
  meal.instructions = xss(meal.instructions);

  const extenstion = meal.image.name.split(".").pop();
  const fileName = `${meal.slug}.${extenstion}`;

  const bufferedImage = await meal.image.arrayBuffer();

  s3.putObject({
    Bucket: 'anirudhneela-nextjs-demo-users-image',
    Key: fileName,
    Body: Buffer.from(bufferedImage),
    ContentType: meal.image.type,
  })

  meal.image = fileName;

  db.prepare(`
      INSERT INTO meals
      (title, summary, image, instructions, creator, creator_email, slug)
      VALUES(
        @title,
        @summary,
        @image,
        @instructions,
        @creator,
        @creator_email,
        @slug
      )
    `).run(meal);
}
