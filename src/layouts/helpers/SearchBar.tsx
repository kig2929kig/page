import dateFormat from "@/lib/utils/dateFormat";
import { humanize, slugify } from "@/lib/utils/textConverter";
import Fuse from "fuse.js";
import React, { useEffect, useRef, useState } from "react";

export type SearchItem = {
  slug: string;
  data: any;
  content: any;
};

interface Props {
  searchList: SearchItem[];
}

interface SearchResult {
  item: SearchItem;
  refIndex: number;
}


function PostCard({ item }: { item: SearchItem }) {
  const categories: string[] = item.data.categories ?? [];
  const tags: string[] = (item.data.tags ?? []).filter(
    (tag: string) => !categories.includes(tag),
  );
  const author: string | undefined = item.data.authors?.[0];
  return (
    <article className="h-full overflow-hidden rounded-3xl bg-white ring-1 ring-[#E3E9F2] shadow-[0_8px_30px_rgba(53,102,154,0.07)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(53,102,154,0.13)]">
      {item.data.image && (
        <a
          href={`/${item.slug}`}
          className="group block overflow-hidden bg-[#FFF8EC]"
          aria-label={item.data.title}
        >
          <img
            className="aspect-[1344/630] w-full bg-[#FFF8EC] object-contain transition duration-300 group-hover:scale-[1.02]"
            src={item.data.image}
            alt={item.data.title}
            width={560}
            height={263}
            loading="lazy"
          />
        </a>
      )}
      <div className="flex flex-col px-5 py-5 md:px-7 md:py-6">
        {categories.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category}>
                <a
                  href={`/categories/${slugify(category)}/`}
                  className="inline-block rounded-full bg-[#DCEBF8] px-3 py-1 text-xs font-bold text-[#1E4E79] ring-1 ring-[#B9D2EA] transition hover:bg-[#C7DCEF]"
                >
                  {humanize(category)}
                </a>
              </li>
            ))}
          </ul>
        )}
        <h3 className="mb-2.5 text-[20px] leading-snug font-bold tracking-tight break-keep text-balance text-[#0F172A]">
          <a
            href={`/${item.slug}`}
            className="block transition duration-300 hover:text-primary"
          >
            {item.data.title}
          </a>
        </h3>
        <p className="line-clamp-3 text-[15px] leading-relaxed break-keep text-[#334155]">
          {item.data.description ?? ""}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium whitespace-nowrap text-[#334155]">
          {author && (
            <a href="/about/" className="font-medium hover:text-primary">
              {author}
            </a>
          )}
          {author && <span aria-hidden="true">·</span>}
          <time>{dateFormat(item.data.date)}</time>
        </div>
        {tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            {tags.map((tag) => (
              <li key={tag}>
                <a
                  href={`/tags/${slugify(tag)}/`}
                  className="inline-block rounded-md bg-[#EEF4FA] px-2.5 py-1 text-[13px] font-semibold text-[#1E293B] ring-1 ring-[#D6E3F0] transition hover:bg-[#DCEBF8] hover:text-[#1E4E79]"
                >
                  #{humanize(tag)}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export default function SearchBar({ searchList }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputVal, setInputVal] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[] | null>(
    null,
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputVal(e.currentTarget.value);
  };

  const fuse = new Fuse(searchList, {
    keys: ["data.title", "data.categories", "data.tags"],
    includeMatches: true,
    minMatchCharLength: 2,
    threshold: 0.5,
  });

  useEffect(() => {
    const searchUrl = new URLSearchParams(window.location.search);
    const searchStr = searchUrl.get("q");
    if (searchStr) setInputVal(searchStr);

    setTimeout(function () {
      inputRef.current!.selectionStart = inputRef.current!.selectionEnd =
        searchStr?.length || 0;
    }, 50);
  }, []);

  useEffect(() => {
    let inputResult = inputVal.length > 2 ? fuse.search(inputVal) : [];
    setSearchResults(inputResult);

    if (inputVal.length > 0) {
      const searchParams = new URLSearchParams(window.location.search);
      searchParams.set("q", inputVal);
      const newRelativePathQuery =
        window.location.pathname + "?" + searchParams.toString();
      history.pushState(null, "", newRelativePathQuery);
    } else {
      history.pushState(null, "", window.location.pathname);
    }
  }, [inputVal]);

  const suggestions = Array.from(
    new Set(
      searchList.flatMap((item) => [
        ...(item.data.categories ?? []),
        ...(item.data.tags ?? []),
      ]),
    ),
  ).slice(0, 6);
  const recentPosts = [...searchList]
    .sort(
      (a, b) =>
        new Date(b.data.date).getTime() - new Date(a.data.date).getTime(),
    )
    .slice(0, 5);

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <label htmlFor="blog-search" className="sr-only">
          검색어
        </label>
        <input
          id="blog-search"
          className="form-input h-11 w-full flex-1 text-left text-[#1E293B] placeholder:text-[#475569]"
          placeholder="제목, 카테고리, 태그로 검색해 보세요"
          type="search"
          name="search"
          value={inputVal}
          onChange={handleChange}
          autoComplete="off"
          autoFocus
          ref={inputRef}
        />
        <button
          type="submit"
          className="h-11 shrink-0 rounded-lg bg-[#35669A] px-5 text-sm font-semibold text-white transition hover:bg-[#2B5784]"
        >
          검색
        </button>
      </form>

      {suggestions.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#334155]">추천 검색어</span>
          {suggestions.map((keyword) => (
            <button
              key={keyword}
              type="button"
              onClick={() => setInputVal(keyword)}
              className="rounded-full bg-[#DCEBF8] px-3 py-1 text-sm font-semibold text-[#1E4E79] ring-1 ring-[#B9D2EA] transition hover:bg-[#DCEBF8]"
            >
              {keyword}
            </button>
          ))}
        </div>
      )}

      {inputVal.length > 1 && (
        <div className="my-6 text-[15px] text-[#334155]" aria-live="polite">
          ‘{inputVal}’ 검색 결과 {searchResults?.length ?? 0}건
          {(searchResults?.length ?? 0) === 0 && (
            <span className="mt-1 block text-sm text-[#334155]">
              다른 단어로 검색하거나 아래 최근 글을 확인해 보세요.
            </span>
          )}
        </div>
      )}

      {inputVal.length <= 1 && recentPosts.length > 0 && (
        <div className="mt-10 border-t border-[#E8EEF5] pt-7">
          <h2 className="mb-4 text-lg font-bold text-[#0F172A]">최근 글</h2>
          <div className="row gy-5 gx-4">
            {recentPosts.map((item) => (
              <div key={item.slug} className="col-12 sm:col-6">
                <PostCard item={item} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="row gy-5 gx-4">
        {searchResults?.map(({ item }) => (
          <div key={item.slug} className="col-12 sm:col-6">
            <PostCard item={item} />
          </div>
        ))}
      </div>
    </div>
  );
}
