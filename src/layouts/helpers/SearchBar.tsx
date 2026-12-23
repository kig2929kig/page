import dateFormat from "@/lib/utils/dateFormat";
import { humanize, slugify } from "@/lib/utils/textConverter";
import Fuse from "fuse.js";
import React, { useEffect, useRef, useState } from "react";
import { BiCalendarEdit, BiCategoryAlt } from "react-icons/bi";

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
          className="form-input h-11 w-full flex-1 text-left text-[#1E293B] placeholder:text-[#64748B]"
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
              className="rounded-full bg-[#EBF3FA] px-3 py-1 text-sm font-medium text-[#35669A] transition hover:bg-[#DCEBF8]"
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
            <span className="mt-1 block text-sm text-[#475569]">
              다른 단어로 검색하거나 아래 최근 글을 확인해 보세요.
            </span>
          )}
        </div>
      )}

      {inputVal.length <= 1 && recentPosts.length > 0 && (
        <div className="mt-10 border-t border-[#E8EEF5] pt-7">
          <h2 className="mb-4 text-lg font-bold text-[#0F172A]">최근 글</h2>
          <ul className="space-y-2.5">
            {recentPosts.map((item) => (
              <li key={item.slug}>
                <a
                  href={`/${item.slug}`}
                  className="text-[15px] font-medium text-[#334155] transition hover:text-primary"
                >
                  {item.data.title}
                </a>
                <span className="ml-2 text-[13px] text-[#475569]">
                  {dateFormat(item.data.date)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="row">
        {searchResults?.map(({ item }) => (
          <div key={item.slug} className={"col-12 mb-8 sm:col-6"}>
            {item.data.image && (
              <a
                href={`/${item.slug}`}
                className="rounded-lg block hover:text-primary overflow-hidden group"
              >
                <img
                  className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  src={item.data.image}
                  alt={item.data.title}
                  width={445}
                  height={230}
                />
              </a>
            )}

            <ul className="mt-4 mb-2 flex flex-wrap items-center text-sm text-[#475569]">
              <li className="mr-5 flex items-center flex-wrap font-medium">
                <BiCalendarEdit className="mr-1 h-5 w-5 text-gray-600" />
                <>{dateFormat(item.data.date)}</>
              </li>
              <li className="mr-5 flex items-center flex-wrap">
                <BiCategoryAlt className="mr-1 h-[18px] w-[18px] text-gray-600" />
                <>
                  <ul>
                    {item.data.categories.map((category: string, i: number) => (
                      <li key={i} className="inline-block">
                        <a
                          href={`/categories/${slugify(category)}/`}
                          className="mr-2 hover:text-primary font-medium"
                        >
                          {humanize(category)}
                          {i !== item.data.categories.length - 1 && ","}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              </li>
            </ul>

            <h3 className="mb-2">
              <a
                href={`/${item.slug}`}
                className="block hover:text-primary transition duration-300"
              >
                {item.data.title}
              </a>
            </h3>
            <p className="line-clamp-2 text-[15px] leading-relaxed text-[#334155]">
              {item.data.description ?? ""}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
