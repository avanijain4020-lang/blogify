import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Search, Clock, Heart, SlidersHorizontal, BookOpen } from 'lucide-react';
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

const CATEGORIES = ['All', 'Technology', 'Design', 'Coding', 'Marketing', 'Life', 'Business', 'Other'];

export const Feed: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);

  // Sync state with search params
  const searchVal = searchParams.get('search') || '';
  const categoryVal = searchParams.get('category') || 'All';
  const sortByVal = searchParams.get('sortBy') || 'createdAt:desc';

  const [searchInput, setSearchInput] = useState(searchVal);

  useEffect(() => {
    setSearchInput(searchVal);
  }, [searchVal]);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const pageNum = parseInt(searchParams.get('page') || '1');
      setPage(pageNum);

      let url = `/blogs?page=${pageNum}&limit=6`;
      if (categoryVal && categoryVal !== 'All') {
        url += `&category=${encodeURIComponent(categoryVal)}`;
      }
      if (searchVal) {
        url += `&search=${encodeURIComponent(searchVal)}`;
      }
      if (sortByVal) {
        url += `&sortBy=${encodeURIComponent(sortByVal)}`;
      }

      const { data } = await api.get(url);
      setBlogs(data.blogs || []);
      setTotalPages(data.pages || 1);
      setTotalBlogs(data.total || 0);
    } catch (error) {
      console.error('Error fetching feed blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [searchParams]);

  const updateFilters = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', '1'); // Reset to page 1 on filter change
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters('search', searchInput);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set('page', newPage.toString());
      setSearchParams(newParams);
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

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-display">
              Explore Articles
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Showing {totalBlogs} {totalBlogs === 1 ? 'post' : 'posts'}
            </p>
          </div>

          {/* Search bar & Sort */}
          <div className="flex flex-col sm:flex-row gap-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full sm:w-64 rounded-xl border border-input bg-card py-2 pl-9 pr-4 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </form>

            <div className="flex items-center gap-2 border border-input bg-card rounded-xl px-3 py-2 text-sm">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <select
                value={sortByVal}
                onChange={(e) => updateFilters('sortBy', e.target.value)}
                className="bg-transparent text-sm font-medium text-foreground outline-none cursor-pointer"
              >
                <option value="createdAt:desc">Latest</option>
                <option value="createdAt:asc">Oldest</option>
                <option value="likes:desc">Popular</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Badge Slider */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => updateFilters('category', cat)}
              className={`rounded-full px-5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors border select-none ${
                categoryVal === cat
                  ? 'bg-primary border-primary text-primary-foreground'
                  : 'bg-card border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Blog Posts Grid */}
        {loading ? (
          <div className="flex justify-center py-40">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-32 border border-dashed rounded-3xl bg-card">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-bold text-foreground">No matches found</h3>
            <p className="mt-2 text-sm text-muted-foreground">Try adjusting your filters, sorting, or search keywords.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogs.map((blog, idx) => (
                <motion.article
                  key={blog._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-lg transition-all"
                >
                  <Link to={`/blogs/${blog._id}`}>
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      <img
                        src={getImageUrl(blog.image)}
                        alt={blog.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-primary/95 px-3 py-0.5 text-xs font-bold text-primary-foreground">
                        {blog.category}
                      </span>
                    </div>
                  </Link>

                  <div className="flex-1 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <img
                          src={getAvatarUrl(blog.author)}
                          alt={blog.author.username}
                          className="h-5 w-5 rounded-full object-cover"
                        />
                        <span className="font-medium text-foreground">{blog.author.username}</span>
                      </div>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {blog.readingTime} min read
                      </span>
                    </div>

                    <Link to={`/blogs/${blog._id}`} className="block">
                      <h3 className="font-extrabold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug font-display">
                        {blog.title}
                      </h3>
                    </Link>

                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                      {blog.content.replace(/[#*`_[\]]/g, '')}
                    </p>
                  </div>

                  <div className="px-5 py-4 border-t border-border/60 flex items-center justify-between bg-secondary/10">
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(blog.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground font-semibold">
                        <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" />
                        {blog.likes.length}
                      </span>
                      <Link
                        to={`/blogs/${blog._id}`}
                        className="text-xs font-bold text-primary hover:opacity-80"
                      >
                        Read More →
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-40"
                >
                  Previous
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                  <button
                    key={pNum}
                    onClick={() => handlePageChange(pNum)}
                    className={`h-9 w-9 rounded-lg text-sm font-semibold transition-colors ${
                      page === pNum
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border bg-card text-foreground hover:bg-secondary'
                    }`}
                  >
                    {pNum}
                  </button>
                ))}

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Feed;
