import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import config from "@/config/config.json";
import { getSinglePage } from "@/lib/contentParser.astro";
import { sortByDate } from "@/lib/utils/sortFunctions";

export async function GET(context: APIContext) {
  const posts = sortByDate(await getSinglePage("posts"));

  return rss({
    title: config.site.title,
    description: config.metadata.meta_description,
    site: context.site ?? config.site.base_url,
    trailingSlash: true,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description ?? "",
      pubDate: post.data.date ?? new Date(),
      link: `/blog/${post.id}/`,
    })),
    customData: `<language>ko</language>`,
  });
}
