"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Calendar,
  Clock,
  Search,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Eye,
  Filter,
  Grid,
  List,
  Tag,
  Sparkles,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { blogService, Blog } from "../../services/blog.service";
import { getStorefrontTheme } from "@/config/storefrontThemes";
import {
  NO_IMAGE_FALLBACK,
  resolveImageSource,
} from "@/services/imageFallback";

const FALLBACK_BLOG_IMAGE =
  NO_IMAGE_FALLBACK || "/images/fallback/fallback-product.jpeg";

function useResolvedDarkMode(): boolean {
  const { resolvedTheme, theme } = useTheme();
  const [domDark, setDomDark] = useState(false);

  useEffect(() => {
    const readDomTheme = () => {
      if (typeof document === "undefined") return false;
      const root = document.documentElement;
      return (
        root.getAttribute("data-theme") === "dark" ||
        root.classList.contains("dark")
      );
    };

    setDomDark(readDomTheme());

    if (typeof document === "undefined") return;
    const observer = new MutationObserver(() => {
      setDomDark(readDomTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, [resolvedTheme, theme]);

  return (
    resolvedTheme === "dark" ||
    theme === "dark" ||
    (resolvedTheme !== "light" && domDark)
  );
}

const formatDate = (dateString?: string) => {
  if (!dateString) return "Recent";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const calculateReadTime = (content: string) => {
  if (!content) return "5 min read";
  const wordCount = content.split(/\s+/).length;
  const readTime = Math.ceil(wordCount / 200);
  return `${readTime} min read`;
};

const BlogCard = ({
  post,
  viewMode = "grid",
  isDark,
}: {
  post: Blog;
  viewMode?: "grid" | "list";
  isDark: boolean;
}) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes || 0);

  const initialSrc = resolveImageSource(post.image) || FALLBACK_BLOG_IMAGE;
  const [imgSrc, setImgSrc] = useState<string>(initialSrc);
  const [imgFailed, setImgFailed] = useState(false);

  const initialAvatarSrc = resolveImageSource(post.author?.avatar) || "";
  const [avatarSrc, setAvatarSrc] = useState<string>(initialAvatarSrc);
  const [avatarFailed, setAvatarFailed] = useState(!initialAvatarSrc);

  useEffect(() => {
    setImgSrc(resolveImageSource(post.image) || FALLBACK_BLOG_IMAGE);
    setImgFailed(false);
    setImageLoaded(false);
  }, [post._id, post.image]);

  useEffect(() => {
    const nextAvatar = resolveImageSource(post.author?.avatar) || "";
    setAvatarSrc(nextAvatar);
    setAvatarFailed(!nextAvatar);
  }, [post._id, post.author?.avatar]);

  const handleImgError = () => {
    if (imgSrc !== FALLBACK_BLOG_IMAGE && !imgFailed) {
      setImgSrc(FALLBACK_BLOG_IMAGE);
      setImageLoaded(true);
    } else {
      setImgFailed(true);
      setImageLoaded(true);
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (!isLiked) {
        await blogService.likeBlog(post._id);
        setLikesCount((prev) => prev + 1);
        setIsLiked(true);
      }
    } catch (error) {
      console.error("Error liking blog:", error);
    }
  };

  const handleActionClick = (e: React.MouseEvent, fn: () => void) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#24262f" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
    color: isDark ? "#f8fafc" : "#0f172a",
  };

  const renderThumbnail = (className: string) => (
    <div className={className}>
      {!imageLoaded && !imgFailed && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100 dark:bg-[#1a1a1a]">
          <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
        </div>
      )}
      {!imgFailed ? (
        <img
          src={imgSrc}
          alt={post.title}
          onLoad={() => setImageLoaded(true)}
          onError={handleImgError}
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 ${
            imageLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-200 p-4 text-center text-xs font-bold text-slate-700 dark:bg-[#1a1a1a] dark:text-slate-300">
          {post.title}
        </div>
      )}
      <div className="absolute left-3 top-3 z-20">
        <span className="rounded-full bg-purple-600/95 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
          {post.category}
        </span>
      </div>
      {post.featured && (
        <div className="absolute right-3 top-3 z-20">
          <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-2.5 py-1 text-xs font-bold text-white">
            <Sparkles className="h-3 w-3" />
            Featured
          </span>
        </div>
      )}
    </div>
  );

  const renderAuthor = (showRole = false) => (
    <div className="mb-4 flex items-center gap-2.5">
      {!avatarFailed && avatarSrc ? (
        <img
          src={avatarSrc}
          alt={post.author?.name || "Author"}
          onError={() => setAvatarFailed(true)}
          className="h-8 w-8 rounded-full border-2 border-purple-500/25 object-cover"
        />
      ) : (
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
          {post.author?.name?.charAt(0) || "A"}
        </div>
      )}
      <div>
        <p
          style={{ color: isDark ? "#ffffff" : "#0f172a" }}
          className="text-sm font-medium"
        >
          {post.author?.name || "Anonymous"}
        </p>
        {showRole && (
          <p className="text-xs text-slate-500 dark:text-gray-400">
            {post.author?.role || "Contributor"}
          </p>
        )}
      </div>
    </div>
  );

  if (viewMode === "list") {
    return (
      <div
        style={cardStyle}
        className="group overflow-hidden rounded-2xl border shadow-sm transition-all duration-300 hover:border-purple-500/50"
      >
        <Link href={`/news/${post._id}`}>
          <div className="flex flex-col md:flex-row">
            {renderThumbnail(
              "relative h-60 w-full shrink-0 overflow-hidden md:h-auto md:w-72",
            )}

            <div className="flex flex-1 flex-col p-6">
              <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-gray-400 sm:text-sm">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatDate(post.publishedAt || post.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {calculateReadTime(post.content)}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {post.views || 0}
                </span>
              </div>

              <h2
                style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                className="mb-3 line-clamp-2 text-xl font-bold transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400"
              >
                {post.title}
              </h2>

              <p className="mb-4 line-clamp-2 text-sm text-slate-600 dark:text-gray-400">
                {post.excerpt}
              </p>

              {renderAuthor(true)}

              <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-4 dark:border-gray-800">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => void handleLike(e)}
                    className="flex items-center gap-1.5 text-slate-500 transition-colors hover:text-rose-500 dark:text-gray-400"
                  >
                    <Heart
                      className={`h-5 w-5 ${
                        isLiked ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                    <span>{likesCount}</span>
                  </button>
                  <span className="flex items-center gap-1.5 text-slate-500 dark:text-gray-400">
                    <MessageCircle className="h-5 w-5" />
                    <span>{post.commentCount || 0}</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleActionClick(e, () => {})}
                    aria-label="Share post"
                    className="text-slate-500 transition-colors hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
                  >
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={(e) =>
                    handleActionClick(e, () => setIsSaved((prev) => !prev))
                  }
                  aria-label="Bookmark post"
                  className={`transition-colors ${
                    isSaved
                      ? "text-purple-600 dark:text-purple-400"
                      : "text-slate-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
                  }`}
                >
                  <Bookmark
                    className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`}
                  />
                </button>
              </div>
            </div>
          </div>
        </Link>
      </div>
    );
  }

  return (
    <div
      style={cardStyle}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-300 hover:border-purple-500/50"
    >
      <Link href={`/news/${post._id}`} className="flex h-full flex-col">
        {renderThumbnail("relative h-48 w-full shrink-0 overflow-hidden")}

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-3 flex items-center gap-3 text-xs text-slate-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.publishedAt || post.createdAt)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {calculateReadTime(post.content)}
            </span>
          </div>

          <h3
            style={{ color: isDark ? "#ffffff" : "#0f172a" }}
            className="mb-2 line-clamp-2 text-lg font-bold transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-400"
          >
            {post.title}
          </h3>

          <p className="mb-4 line-clamp-3 flex-1 text-sm text-slate-600 dark:text-gray-400">
            {post.excerpt}
          </p>

          {renderAuthor(false)}

          <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => void handleLike(e)}
                className="flex items-center gap-1 text-sm text-slate-500 transition-colors hover:text-rose-500 dark:text-gray-400"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isLiked ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
                <span>{likesCount}</span>
              </button>
              <span className="flex items-center gap-1 text-sm text-slate-500 dark:text-gray-400">
                <MessageCircle className="h-4 w-4" />
                <span>{post.commentCount || 0}</span>
              </span>
            </div>
            <button
              type="button"
              onClick={(e) =>
                handleActionClick(e, () => setIsSaved((prev) => !prev))
              }
              aria-label="Bookmark post"
              className={`transition-colors ${
                isSaved
                  ? "text-purple-600 dark:text-purple-400"
                  : "text-slate-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
              />
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
};

const NewsPage = () => {
  const isDark = useResolvedDarkMode();
  const pathname = usePathname();
  const storefrontTheme = getStorefrontTheme(pathname);

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Posts");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const data = await blogService.getAllBlogs({ isPublished: true });
        setBlogs(data);
      } catch (error) {
        console.error("Error fetching blogs:", error);
      } finally {
        setLoading(false);
      }
    };
    void fetchBlogs();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  const categories = useCallback(() => {
    const cats = new Map<string, number>();
    cats.set("All Posts", blogs.length);
    blogs.forEach((blog) => {
      if (blog.category) {
        cats.set(blog.category, (cats.get(blog.category) || 0) + 1);
      }
    });
    return Array.from(cats.entries()).map(([name, count]) => ({ name, count }));
  }, [blogs]);

  const popularTags = useCallback(() => {
    const tags = new Map<string, number>();
    blogs.forEach((blog) => {
      blog.tags?.forEach((tag) => {
        tags.set(tag, (tags.get(tag) || 0) + 1);
      });
    });
    return Array.from(tags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [blogs]);

  const filteredPosts = blogs.filter((post) => {
    if (selectedCategory !== "All Posts" && post.category !== selectedCategory) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        post.title?.toLowerCase().includes(q) ||
        post.excerpt?.toLowerCase().includes(q) ||
        post.tags?.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  const pageStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#121318" : "#f8fafc",
    color: isDark ? "#f8fafc" : "#0f172a",
    ["--storefront-accent" as string]: storefrontTheme.accent,
  };

  const panelStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#24262f" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)",
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: isDark ? "#24262f" : "#ffffff",
    borderColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)",
    color: isDark ? "#ffffff" : "#0f172a",
  };

  if (loading) {
    return (
      <div
        style={pageStyle}
        className="flex min-h-screen items-center justify-center transition-colors duration-300"
      >
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-purple-600 dark:text-purple-400" />
          <p className="text-slate-500 dark:text-gray-400">
            Loading articles...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={pageStyle}
      className="min-h-screen transition-colors duration-300"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Search and View Mode Bar */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-gray-400" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={inputStyle}
              className="w-full rounded-xl border py-3 pl-10 pr-4 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 dark:placeholder:text-gray-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              style={viewMode === "grid" ? undefined : inputStyle}
              className={`rounded-xl border p-3 shadow-sm transition-colors ${
                viewMode === "grid"
                  ? "border-purple-500 bg-purple-600 text-white"
                  : "text-slate-600 hover:border-purple-500 dark:text-gray-400"
              }`}
            >
              <Grid className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              style={viewMode === "list" ? undefined : inputStyle}
              className={`rounded-xl border p-3 shadow-sm transition-colors ${
                viewMode === "list"
                  ? "border-purple-500 bg-purple-600 text-white"
                  : "text-slate-600 hover:border-purple-500 dark:text-gray-400"
              }`}
            >
              <List className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="space-y-6 lg:sticky lg:top-24">
              {/* Categories */}
              <div
                style={panelStyle}
                className="rounded-2xl border p-6 shadow-sm"
              >
                <h3
                  style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                  className="mb-4 flex items-center gap-2 text-lg font-semibold"
                >
                  <Filter className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  Categories
                </h3>
                <div className="space-y-1.5">
                  {categories().map((category) => (
                    <button
                      type="button"
                      key={category.name}
                      onClick={() => setSelectedCategory(category.name)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                        selectedCategory === category.name
                          ? "bg-purple-600/15 font-semibold text-purple-700 dark:bg-purple-600/20 dark:text-purple-400"
                          : "text-slate-600 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-white/5"
                      }`}
                    >
                      <span>{category.name}</span>
                      <span className="text-xs text-slate-400 dark:text-gray-500">
                        {category.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular Tags */}
              {popularTags().length > 0 && (
                <div
                  style={panelStyle}
                  className="rounded-2xl border p-6 shadow-sm"
                >
                  <h3
                    style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                    className="mb-4 flex items-center gap-2 text-lg font-semibold"
                  >
                    <Tag className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    Popular Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {popularTags().map((tag) => (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => setSearchQuery(tag)}
                        style={{
                          backgroundColor: isDark ? "#181a21" : "#f8fafc",
                          borderColor: isDark
                            ? "rgba(255,255,255,0.10)"
                            : "rgba(15,23,42,0.10)",
                        }}
                        className="rounded-full border px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-purple-500 hover:text-purple-600 dark:text-gray-300 dark:hover:text-purple-400"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Blog Posts Grid/List */}
          <div className="lg:col-span-3">
            {currentPosts.length > 0 ? (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
                    : "space-y-6"
                }
              >
                {currentPosts.map((post) => (
                  <BlogCard
                    key={post._id}
                    post={post}
                    viewMode={viewMode}
                    isDark={isDark}
                  />
                ))}
              </div>
            ) : (
              <div
                style={panelStyle}
                className="rounded-2xl border py-16 text-center shadow-sm"
              >
                <Search className="mx-auto mb-4 h-16 w-16 text-slate-300 dark:text-gray-600" />
                <h3
                  style={{ color: isDark ? "#ffffff" : "#0f172a" }}
                  className="mb-2 text-xl font-semibold"
                >
                  No posts found
                </h3>
                <p className="text-slate-500 dark:text-gray-400">
                  Try adjusting your search or filter
                </p>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  style={inputStyle}
                  className="rounded-xl border px-4 py-2 text-sm text-slate-600 transition hover:border-purple-500 hover:text-purple-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:text-purple-400"
                >
                  Previous
                </button>
                {[...Array(totalPages)].map((_, i) => {
                  const active = currentPage === i + 1;
                  return (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      style={active ? undefined : inputStyle}
                      className={`h-10 w-10 rounded-xl border text-sm font-medium transition-all ${
                        active
                          ? "border-purple-500 bg-purple-600 text-white"
                          : "text-slate-600 hover:border-purple-500 hover:text-purple-600 dark:text-gray-300 dark:hover:text-purple-400"
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                  style={inputStyle}
                  className="rounded-xl border px-4 py-2 text-sm text-slate-600 transition hover:border-purple-500 hover:text-purple-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:text-purple-400"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsPage;