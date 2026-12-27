"use client";
import React, { useEffect, useState } from "react";
import { API_ROOT_URL } from "@/services/apiBase";
import {
  Calendar,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Link2,
  Clock,
  Tag,
  ArrowLeft,
  Loader2,
  Check,
  TrendingUp,
  Award,
  Zap,
  Mail,
} from "lucide-react";
import {
  FaFacebookF as Facebook,
  FaTwitter as Twitter,
  FaLinkedinIn as Linkedin,
} from "react-icons/fa";
import Link from "next/link";

interface Author {
  name: string;
  avatar: string;
  role: string;
  email: string;
  bio?: string;
}

interface Blog {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  author: Author;
  tags: string[];
  featured: boolean;
  views: number;
  likes: number;
  commentCount: number;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  isPublished: boolean;
}

interface Comment {
  _id?: string;
  user: {
    name: string;
    email: string;
    avatar: string;
  };
  text: string;
  createdAt: string;
}
const FALLBACK_IMAGE = "/images/fallback/fallback-product.jpeg";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 dark:!border-gray-700 dark:!bg-gray-900/60 dark:!text-white dark:placeholder:text-gray-500 dark:focus:!bg-gray-900/80";

const NewsDetails = ({ newsId }: { newsId: string }) => {
  const [news, setNews] = useState<Blog | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentName, setCommentName] = useState("");
  const [commentEmail, setCommentEmail] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Recent";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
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

  useEffect(() => {
    const fetchNewsDetails = async () => {
      if (!newsId) {
        setError("No news ID provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setImageLoaded(false);
        setImageFailed(false);
        const response = await fetch(`${API_ROOT_URL}/blogs/${newsId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch news");
        }

        setNews(data.data);
        setLikesCount(data.data.likes || 0);

        if (data.data._id) {
          try {
            const commentsResponse = await fetch(
              `${API_ROOT_URL}/blogs/${data.data._id}/comments`,
            );
            const commentsData = await commentsResponse.json();
            setComments(commentsData.data || []);
          } catch (err) {
            console.error("Error fetching comments:", err);
          }
        }

        if (data.data.category) {
          try {
            const relatedResponse = await fetch(
              `${API_ROOT_URL}/blogs?category=${data.data.category}&limit=10`,
            );
            const relatedData = await relatedResponse.json();

            const filtered = (relatedData.data || []).filter(
              (post: Blog) => post._id !== data.data._id,
            );

            const seen = new Set<string>();
            const uniqueRelated = filtered
              .filter((post: Blog) => {
                if (seen.has(post._id)) return false;
                seen.add(post._id);
                return true;
              })
              .slice(0, 3);

            setRelatedPosts(uniqueRelated);
          } catch (err) {
            console.error("Error fetching related posts:", err);
          }
        }
      } catch (err) {
        console.error("Error fetching news:", err);
        setError(
          err instanceof Error ? err.message : "Failed to fetch news details",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNewsDetails();
  }, [newsId]);

  const handleLike = async () => {
    if (!news || isLiked) return;

    try {
      const response = await fetch(`${API_ROOT_URL}/blogs/${news._id}/like`, {
        method: "POST",
      });

      if (response.ok) {
        setLikesCount((prev) => prev + 1);
        setIsLiked(true);
      }
    } catch (error) {
      console.error("Error liking blog:", error);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!news || !commentText.trim() || !commentName.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await fetch(
        `${API_ROOT_URL}/blogs/${news._id}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: commentName,
            email: commentEmail || "anonymous@example.com",
            text: commentText,
          }),
        },
      );
      const data = await response.json();

      if (response.ok) {
        setComments([data.data, ...comments]);
        setCommentText("");
        setCommentName("");
        setCommentEmail("");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const shareOnFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        window.location.href,
      )}`,
      "_blank",
    );
    setShowShareMenu(false);
  };

  const shareOnTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        news?.title || "",
      )}&url=${encodeURIComponent(window.location.href)}`,
      "_blank",
    );
    setShowShareMenu(false);
  };

  const shareOnLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
        window.location.href,
      )}&title=${encodeURIComponent(news?.title || "")}`,
      "_blank",
    );
    setShowShareMenu(false);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    setShowShareMenu(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 transition-colors dark:bg-gradient-to-b dark:from-gray-900 dark:to-black">
        <div className="text-center">
          <Loader2 className="mx-auto mb-6 h-16 w-16 animate-spin text-purple-600 dark:text-purple-500" />
          <p className="text-lg text-slate-600 dark:text-gray-400">
            Loading amazing content...
          </p>
        </div>
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 transition-colors dark:bg-gradient-to-b dark:from-gray-900 dark:to-black">
        <div className="mx-auto max-w-md px-4 text-center">
          <div className="mb-6 text-8xl">🔍</div>
          <h2 className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">
            Article Not Found
          </h2>
          <p className="mb-8 text-slate-600 dark:text-gray-400">
            {error ||
              "The article you're looking for doesn't exist or has been removed."}
          </p>
          <Link
            href="/news"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-4 text-white shadow-lg transition-all duration-300 hover:from-purple-700 hover:to-pink-700 hover:shadow-purple-500/25"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to News
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-gradient-to-b dark:from-gray-900 dark:to-black dark:text-white">
      {/* Hero Section (always dark scrim for crisp image readability) */}
      <div className="relative h-[70vh] min-h-[500px] overflow-hidden bg-slate-900">
        <div className="absolute inset-0">
          {news.image && !imageFailed ? (
            <>
              {!imageLoaded && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-br from-purple-900/50 to-black">
                  <Loader2 className="h-12 w-12 animate-spin text-purple-400" />
                </div>
              )}
              <img
                src={news.image}
                alt={news.title}
                className={`h-full w-full object-cover transition-all duration-700 ${imageLoaded ? "scale-105" : "scale-100"
                  }`}
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  setImageFailed(true);
                  setImageLoaded(true);
                }}
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-950 via-gray-900 to-black">
              <p className="px-6 text-center text-lg font-semibold uppercase tracking-widest text-purple-200">
                No image available
              </p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-purple-950/40 to-transparent" />
        </div>

        <div className="relative z-10 flex h-full items-end">
          <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
            <div className="mb-6">
              <Link
                href="/news"
                className="group inline-flex items-center gap-2 text-gray-200 transition-colors hover:text-purple-300"
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to News</span>
              </Link>
            </div>

            <div className="mb-6 flex flex-wrap gap-3">
              <span className="rounded-full bg-purple-600/90 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-sm">
                {news.category}
              </span>
              {news.featured && (
                <span className="flex items-center gap-2 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg">
                  <Award className="h-4 w-4" />
                  Featured
                </span>
              )}
            </div>

            <h1 className="mb-6 max-w-4xl text-4xl font-bold leading-tight text-white md:text-6xl lg:text-7xl">
              {news.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-gray-200">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-lg font-bold text-white shadow-lg">
                  {news.author?.name?.charAt(0) || "A"}
                </div>
                <div>
                  <p className="font-semibold text-white">
                    {news.author?.name || "Anonymous"}
                  </p>
                  <p className="text-sm text-gray-300">
                    {news.author?.role || "Contributor"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(news.publishedAt || news.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{calculateReadTime(news.content)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>{news.views || 0} views</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Author Bio Card */}
            <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-gray-700 dark:bg-gradient-to-br dark:from-gray-800/50 dark:to-gray-900/50 dark:shadow-xl dark:backdrop-blur-sm">
              <div className="flex items-start gap-6">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-2xl font-bold text-white shadow-lg">
                  {news.author?.name?.charAt(0) || "A"}
                </div>
                <div className="flex-1">
                  <h3 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">
                    {news.author?.name || "Anonymous"}
                  </h3>
                  <p className="mb-3 font-medium text-purple-600 dark:text-purple-400">
                    {news.author?.role || "Contributor"}
                  </p>
                  <p className="leading-relaxed text-slate-600 dark:text-gray-400">
                    {news.author?.bio ||
                      "Passionate gamer and tech enthusiast sharing insights about the latest in gaming and technology."}
                  </p>
                  {news.author?.email && (
                    <Link
                      href={`mailto:${news.author.email}`}
                      className="mt-4 inline-flex items-center gap-2 text-sm text-purple-600 transition hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
                    >
                      <Mail className="h-4 w-4" />
                      {news.author.email}
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Article Content */}
            <div className="prose prose-lg mb-12 max-w-none text-slate-800 dark:prose-invert dark:text-gray-200">
              <div dangerouslySetInnerHTML={{ __html: news.content }} />
            </div>

            {/* Tags */}
            {news.tags && news.tags.length > 0 && (
              <div className="mb-12">
                <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
                  <Tag className="h-5 w-5" />
                  Tags
                </h3>
                <div className="flex flex-wrap gap-3">
                  {news.tags.map((tag, index) => (
                    <Link
                      key={index}
                      href={`/news?tag=${tag}`}
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 transition-all duration-300 hover:border-purple-500 hover:bg-purple-50 hover:text-purple-700 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-300 dark:backdrop-blur-sm dark:hover:bg-purple-500/10 dark:hover:text-purple-400"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mb-12 flex flex-wrap items-center gap-4 border-y border-slate-200 py-8 dark:border-gray-800">
              <button
                type="button"
                onClick={handleLike}
                disabled={isLiked}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-6 py-3 font-medium transition-all duration-300 ${isLiked
                    ? "border-red-500 bg-red-500/15 text-red-600 dark:bg-red-500/20 dark:text-red-400"
                    : "border-slate-200 bg-white text-slate-700 hover:border-red-500 hover:bg-red-50 hover:text-red-600 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-300 dark:hover:bg-red-500/20 dark:hover:text-red-400"
                  }`}
              >
                <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
                <span>{likesCount} Likes</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowShareMenu(!showShareMenu)}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-medium text-slate-700 transition-all duration-300 hover:border-purple-500 hover:bg-purple-50 hover:text-purple-700 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-300 dark:hover:bg-purple-500/20 dark:hover:text-purple-400"
                >
                  <Share2 className="h-5 w-5" />
                  <span>Share</span>
                </button>

                {showShareMenu && (
                  <div className="absolute top-full left-0 z-10 mt-2 min-w-[220px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:shadow-2xl">
                    <button
                      type="button"
                      onClick={shareOnFacebook}
                      className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-slate-700 transition hover:bg-purple-50 hover:text-purple-700 dark:text-gray-300 dark:hover:bg-purple-500/20 dark:hover:text-purple-400"
                    >
                      <Facebook className="h-4 w-4" />
                      Facebook
                    </button>
                    <button
                      type="button"
                      onClick={shareOnTwitter}
                      className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-slate-700 transition hover:bg-purple-50 hover:text-purple-700 dark:text-gray-300 dark:hover:bg-purple-500/20 dark:hover:text-purple-400"
                    >
                      <Twitter className="h-4 w-4" />
                      Twitter
                    </button>
                    <button
                      type="button"
                      onClick={shareOnLinkedIn}
                      className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-slate-700 transition hover:bg-purple-50 hover:text-purple-700 dark:text-gray-300 dark:hover:bg-purple-500/20 dark:hover:text-purple-400"
                    >
                      <Linkedin className="h-4 w-4" />
                      LinkedIn
                    </button>
                    <button
                      type="button"
                      onClick={copyLink}
                      className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-slate-700 transition hover:bg-purple-50 hover:text-purple-700 dark:text-gray-300 dark:hover:bg-purple-500/20 dark:hover:text-purple-400"
                    >
                      <Link2 className="h-4 w-4" />
                      Copy Link
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsSaved(!isSaved)}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-6 py-3 font-medium transition-all duration-300 ${isSaved
                    ? "border-purple-500 bg-purple-500/15 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400"
                    : "border-slate-200 bg-white text-slate-700 hover:border-purple-500 hover:bg-purple-50 hover:text-purple-700 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-300 dark:hover:bg-purple-500/20 dark:hover:text-purple-400"
                  }`}
              >
                <Bookmark
                  className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`}
                />
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>
            </div>

            {/* Comments Section */}
            <div id="comments">
              <h3 className="mb-6 flex items-center gap-3 text-2xl font-bold text-slate-900 dark:text-white">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-500/20">
                  <MessageCircle className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                Comments ({comments.length})
              </h3>

              {/* Comment Form */}
              <form
                onSubmit={handleSubmitComment}
                className="mb-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-gray-700 dark:bg-gradient-to-br dark:from-gray-800/50 dark:to-gray-900/50 dark:shadow-xl dark:backdrop-blur-sm"
              >
                <h4 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
                  Leave a Comment
                </h4>
                <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Your Name *"
                    value={commentName}
                    onChange={(e) => setCommentName(e.target.value)}
                    className={inputClass}
                    required
                  />
                  <input
                    type="email"
                    placeholder="Your Email (optional)"
                    value={commentEmail}
                    onChange={(e) => setCommentEmail(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <textarea
                  rows={4}
                  placeholder="Share your thoughts... *"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className={`${inputClass} mb-4`}
                  required
                />
                <button
                  type="submit"
                  disabled={submittingComment}
                  className="cursor-pointer rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-3 font-medium text-white shadow-lg transition-all duration-300 hover:from-purple-700 hover:to-pink-700 hover:shadow-purple-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingComment ? (
                    <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                  ) : (
                    "Post Comment"
                  )}
                </button>
              </form>

              {/* Comments List */}
              <div className="space-y-4">
                {comments.length > 0 ? (
                  comments.map((comment, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs transition-all duration-300 hover:border-slate-300 dark:border-gray-800 dark:bg-gradient-to-br dark:from-gray-800/30 dark:to-gray-900/30 dark:shadow-none dark:hover:border-gray-700"
                    >
                      <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 font-bold text-white">
                          {comment.user?.name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {comment.user?.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-gray-500">
                            {formatDate(comment.createdAt)}
                          </p>
                        </div>
                      </div>
                      <p className="ml-13 text-slate-700 dark:text-gray-300">
                        {comment.text}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-slate-200 bg-white py-12 text-center dark:border-gray-800 dark:bg-gradient-to-br dark:from-gray-800/30 dark:to-gray-900/30">
                    <MessageCircle className="mx-auto mb-3 h-12 w-12 text-slate-400 dark:text-gray-600" />
                    <p className="text-slate-500 dark:text-gray-500">
                      No comments yet. Be the first to share your thoughts!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-8">
              {/* Trending Section */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gradient-to-br dark:from-gray-800/50 dark:to-gray-900/50 dark:shadow-xl dark:backdrop-blur-sm">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
                  <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  Trending Now
                </h3>
                <div className="space-y-4">
                  {relatedPosts.slice(0, 2).map((post, index) => (
                    <Link
                      key={post._id}
                      href={`/news/${post.slug || post._id}`}
                      className="group block"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700 dark:bg-purple-500/20 dark:text-purple-400">
                          {index + 1}
                        </div>
                        <p className="line-clamp-2 flex-1 text-sm text-slate-700 transition group-hover:text-purple-600 dark:text-gray-300 dark:group-hover:text-purple-400">
                          {post.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Related Posts */}
              {relatedPosts.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gradient-to-br dark:from-gray-800/50 dark:to-gray-900/50 dark:shadow-xl dark:backdrop-blur-sm">
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
                    <Zap className="h-5 w-5 text-amber-500 dark:text-yellow-400" />
                    You Might Also Like
                  </h3>
                  <div className="space-y-4">
                    {relatedPosts.map((post, index) => (
                      <Link
                        key={index}
                        href={`/news/${post.slug || post._id}`}
                        className="group block"
                      >
                        <div className="flex gap-4">
                          {post.image && (
                            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-gray-800">
                              <img
                                src={post.image?.trim() || FALLBACK_IMAGE}
                                alt={post.title}
                                loading="lazy"
                                decoding="async"
                                onError={(e) => {
                                  const target = e.currentTarget;
                                  if (target.src !== FALLBACK_IMAGE && !target.dataset.fallbackApplied) {
                                    target.dataset.fallbackApplied = "true";
                                    target.src = FALLBACK_IMAGE;
                                  }
                                }}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                              />
                            </div>
                          )}
                          <div className="flex-1">
                            <h4 className="mb-1 line-clamp-2 text-sm font-medium text-slate-900 transition group-hover:text-purple-600 dark:text-white dark:group-hover:text-purple-400">
                              {post.title}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-gray-500">
                              {formatDate(post.publishedAt || post.createdAt)}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Newsletter */}
              <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-6 shadow-sm dark:border-purple-500/30 dark:from-purple-600/20 dark:to-pink-600/20 dark:shadow-xl dark:backdrop-blur-sm">
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                  Stay Updated
                </h3>
                <p className="mb-4 text-sm text-slate-600 dark:text-gray-400">
                  Get the latest gaming news straight to your inbox
                </p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="Your email"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 dark:!border-gray-700 dark:!bg-gray-900/60 dark:!text-white dark:placeholder:text-gray-500"
                  />
                  <button
                    type="button"
                    className="cursor-pointer rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-700"
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copy Success Toast */}
      {copied && (
        <div className="fixed right-4 bottom-4 flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 px-6 py-3 text-white shadow-2xl">
          <Check className="h-5 w-5" />
          <span>Link copied to clipboard!</span>
        </div>
      )}
    </div>
  );
};

export default NewsDetails;
