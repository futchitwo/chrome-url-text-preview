
import * as cheerio from 'cheerio';
import type { Preview } from '#shared/types';

export default defineEventHandler(async (event): Promise<Preview[]> => {
  const { urls } = await readBody(event);

  if (!urls || !Array.isArray(urls)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request: urls must be an array',
    });
  }

  const results = await Promise.all(
    urls.map(async (url): Promise<Preview> => {
      try {
        const html = await $fetch<string>(url);
        const $ = cheerio.load(html);

        const getMetaProperty = (name: string) => {
          return $(`meta[property="${name}"]`).attr('content') || $(`meta[name="${name}"]`).attr('content');
        };

        const title = getMetaProperty('og:title') || $('title').text();
        const description = getMetaProperty('og:description') || getMetaProperty('description');
        const image = getMetaProperty('og:image');
        const twitterCard = {
          card: getMetaProperty('twitter:card'),
          player: getMetaProperty('twitter:player'),
        };

        return {
          url,
          title,
          description,
          image,
          twitterCard,
        };
      } catch (error) {
        return {
          url,
          title: 'Could not fetch page',
          description: null,
          image: null,
          twitterCard: null,
        };
      }
    })
  );

  return results;
});
