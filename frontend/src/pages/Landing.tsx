import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ArrowRight, BookOpen, Clock, Heart, Search, Sparkles, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

interface Author {
  username: string;
  profileImage?: string;
}

interface Blog {
  _id: string;
  title: string;
  content: string;
  image?: string;
  category: string;
  author: Author;
  likes: string[];
  readingTime: number;
  createdAt: string;
}

export const Landing: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchVal, setSearchVal] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLandingBlogs = async () => {
      try {
        const { data } = await api.get('/blogs?limit=6');
        setBlogs(data.blogs || []);
      } catch (error) {
        console.error('Error fetching blogs for landing page', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLandingBlogs();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/blogs?search=${encodeURIComponent(searchVal)}`);
    }
  };

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const getImageUrl = (img?: string) => {
    if (!img) return 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=800&auto=format&fit=crop';
    if (img.startsWith('http')) return img;
    const backendUrl = API_URL.replace('/api', '');
    return `${backendUrl}${img}`;
  };

  const getAvatarUrl = (author: Author) => {
    if (!author.profileImage) {
      return `https://api.dicebear.com/7.x/initials/svg?seed=${author.username}`;
    }
    if (author.profileImage.startsWith('http')) return author.profileImage;
    const backendUrl = API_URL.replace('/api', '');
    return `${backendUrl}${author.profileImage}`;
  };

  const featured = blogs[0];
  const trending = blogs.slice(1, 4);

  return (
    <div className="min-h-screen bg-background">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 bg-gradient-to-b from-primary/5 via-transparent to-background">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Explore the frontier of ideas
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl font-display"
          >
            Share Your Story with{' '}
            <span className="bg-gradient-to-r from-primary via-indigo-500 to-indigo-600 bg-clip-text text-transparent">
              Blogify
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto max-w-2xl text-lg text-muted-foreground"
          >
            Publish articles, follow technical discoveries, write markdown tutorials, and discuss ideas with developers and creators.
          </motion.p>

          {/* Search Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mx-auto max-w-md"
          >
            <form onSubmit={handleSearchSubmit} className="flex gap-2 p-1.5 rounded-2xl border border-border bg-card shadow-lg">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search categories, titles, keywords..."
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  className="w-full bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow"
              >
                Search
              </button>
            </form>
          </motion.div>

          {/* Quick Categories */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap justify-center gap-2 pt-4"
          >
            {['Technology', 'Design', 'Coding', 'Marketing', 'Life'].map((cat) => (
              <Link
                key={cat}
                to={`/blogs?category=${cat}`}
                className="rounded-full border border-border bg-card px-4 py-1 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary transition-all"
              >
                #{cat}
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 2. Featured & Trending Posts */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-20 border border-dashed rounded-3xl bg-card">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-bold text-foreground">No posts yet</h3>
            <p className="mt-2 text-sm text-muted-foreground">Be the first to share an article on Blogify!</p>
            <Link to="/create" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90">
              Write a Blog Post <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Featured Post (Col span 2) */}
            {featured && (
              <div className="lg:col-span-2 space-y-6">
                <h2 className="text-2xl font-bold flex items-center gap-2 font-display">
                  <Sparkles className="h-5 w-5 text-yellow-500" /> Featured Post
                </h2>
                <div className="group overflow-hidden rounded-3xl border border-border bg-card shadow-md transition-all hover:shadow-xl glass">
                  <Link to={`/blogs/${featured._id}`}>
                    <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                      <img
                        src={getImageUrl(featured.image)}
                        alt={featured.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-primary/90 px-3.5 py-1 text-xs font-bold text-primary-foreground backdrop-blur-sm">
                        {featured.category}
                      </span>
                    </div>
                  </Link>
                  <div className="p-6 sm:p-8 space-y-4">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <img
                          src={getAvatarUrl(featured.author)}
                          alt={featured.author.username}
                          className="h-6 w-6 rounded-full object-cover"
                        />
                        <span className="font-semibold text-foreground">{featured.author.username}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{featured.readingTime} min read</span>
                      </div>
                    </div>
                    <Link to={`/blogs/${featured._id}`} className="block">
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground group-hover:text-primary transition-colors font-display line-clamp-2">
                        {featured.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {featured.content.replace(/[#*`_[\]]/g, '')}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-border/60">
                      <span className="text-xs text-muted-foreground">
                        {new Date(featured.createdAt).toLocaleDateString(undefined, {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                          {featured.likes.length}
                        </span>
                        <Link to={`/blogs/${featured._id}`} className="flex items-center gap-1 text-sm font-semibold text-primary hover:opacity-85">
                          Read Full Article <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Trending Column */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold flex items-center gap-2 font-display">
                <TrendingUp className="h-5 w-5 text-indigo-500" /> Trending
              </h2>
              <div className="space-y-4">
                {trending.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-10 text-center">More articles are on their way!</p>
                ) : (
                  trending.map((blog) => (
                    <div
                      key={blog._id}
                      className="group flex gap-4 p-4 rounded-2xl border border-border bg-card hover:bg-secondary/40 transition-colors shadow-sm"
                    >
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <img
                          src={getImageUrl(blog.image)}
                          alt={blog.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <span className="text-[10px] font-bold text-primary tracking-wider uppercase">
                          {blog.category}
                        </span>
                        <Link to={`/blogs/${blog._id}`} className="block">
                          <h4 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2 truncate-2-lines">
                            {blog.title}
                          </h4>
                        </Link>
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>{blog.author.username}</span>
                          <span className="flex items-center gap-0.5">
                            <Heart className="h-3 w-3 text-red-500" /> {blog.likes.length}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Call To Action (CTA) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary/90 to-indigo-700 px-6 py-16 text-center shadow-xl sm:px-12 sm:py-20"
        >
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          <div className="mx-auto max-w-2xl space-y-6">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl font-display">
              Ready to Share Your Thoughts?
            </h2>
            <p className="text-indigo-100 text-base">
              Create an account, publish articles in full Markdown format with image uploads, interact with developers, and build your digital writing brand.
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Link
                to="/register"
                className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50 shadow transition-transform hover:scale-[1.02]"
              >
                Sign Up Now
              </Link>
              <Link
                to="/blogs"
                className="rounded-xl border border-white/30 bg-transparent px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Browse Articles
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
};
export default Landing;
