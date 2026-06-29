import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { Heart, Clock, Calendar, ArrowLeft, Send, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Author {
  _id: string;
  username: string;
  email: string;
  profileImage?: string;
  bio?: string;
  role?: string;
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

interface Comment {
  _id: string;
  blogId: string;
  userId: {
    _id: string;
    username: string;
    profileImage?: string;
  };
  commentText: string;
  createdAt: string;
}

// A simple custom Markdown parser to avoid external package import bugs
const SimpleMarkdown: React.FC<{ content: string }> = ({ content }) => {
  const parseMarkdown = (text: string) => {
    const lines = text.split('\n');
    let inList = false;
    let inCode = false;
    let codeBlockContent: string[] = [];

    const elements: React.ReactNode[] = [];

    lines.forEach((line, idx) => {
      // Code Blocks
      if (line.trim().startsWith('```')) {
        if (inCode) {
          inCode = false;
          elements.push(
            <pre key={`code-${idx}`} className="bg-secondary/70 text-foreground p-4 rounded-lg overflow-x-auto my-4 font-mono text-sm border border-border">
              <code>{codeBlockContent.join('\n')}</code>
            </pre>
          );
          codeBlockContent = [];
        } else {
          inCode = true;
        }
        return;
      }

      if (inCode) {
        codeBlockContent.push(line);
        return;
      }

      // Headings
      if (line.startsWith('# ')) {
        elements.push(<h1 key={idx} className="text-3xl font-extrabold mt-8 mb-4 border-b pb-2 font-display">{line.substring(2)}</h1>);
        return;
      }
      if (line.startsWith('## ')) {
        elements.push(<h2 key={idx} className="text-2xl font-bold mt-6 mb-3 font-display">{line.substring(3)}</h2>);
        return;
      }
      if (line.startsWith('### ')) {
        elements.push(<h3 key={idx} className="text-xl font-semibold mt-5 mb-2 font-display">{line.substring(4)}</h3>);
        return;
      }

      // Blockquotes
      if (line.startsWith('> ')) {
        elements.push(
          <blockquote key={idx} className="border-l-4 border-primary bg-secondary/30 py-2 px-4 rounded-r-md italic my-4">
            {line.substring(2)}
          </blockquote>
        );
        return;
      }

      // Lists
      if (line.startsWith('- ') || line.startsWith('* ')) {
        if (!inList) {
          inList = true;
        }
        elements.push(<li key={idx} className="ml-6 list-disc text-muted-foreground mb-1">{line.substring(2)}</li>);
        return;
      }

      // Empty Lines
      if (line.trim() === '') {
        inList = false;
        return;
      }

      // Regular Paragraph (or close list)
      inList = false;
      
      // Inline styles parsing (Bold **text**)
      let parsedLine: React.ReactNode = line;
      if (line.includes('**')) {
        const parts = line.split('**');
        parsedLine = parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="font-extrabold text-foreground">{part}</strong> : part);
      }

      elements.push(<p key={idx} className="mb-4 text-muted-foreground leading-relaxed">{parsedLine}</p>);
    });

    return elements;
  };

  return <div className="markdown-body text-base">{parseMarkdown(content)}</div>;
};

export const Details: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [blog, setBlog] = useState<Blog | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentInput, setCommentInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchBlogData = async () => {
      setLoading(true);
      try {
        const blogRes = await api.get(`/blogs/${id}`);
        setBlog(blogRes.data);
        setLikesCount(blogRes.data.likes?.length || 0);
        setIsLiked(user ? blogRes.data.likes?.includes(user._id) : false);

        const commentsRes = await api.get(`/comments/${id}`);
        setComments(commentsRes.data || []);
      } catch (err: any) {
        console.error('Error fetching blog details:', err);
        setErrorMsg(err.response?.data?.message || 'Blog post not found');
      } finally {
        setLoading(false);
      }
    };
    fetchBlogData();
  }, [id, user]);

  const handleLikeToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const { data } = await api.post(`/blogs/${id}/like`);
      setLikesCount(data.likes.length);
      setIsLiked(data.likes.includes(user._id));
    } catch (err) {
      console.error('Error liking/unliking blog:', err);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!commentInput.trim()) return;

    setCommentSubmitting(true);
    try {
      const { data } = await api.post('/comments', {
        blogId: id,
        commentText: commentInput.trim(),
      });
      setComments((prev) => [data, ...prev]);
      setCommentInput('');
    } catch (err) {
      console.error('Error adding comment:', err);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleCommentDelete = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      console.error('Error deleting comment:', err);
    }
  };

  const handleDeletePost = async () => {
    if (!confirm('Are you sure you want to permanently delete this blog post? This will delete all comments on it as well.')) return;
    try {
      await api.delete(`/blogs/${id}`);
      navigate('/dashboard');
    } catch (err) {
      console.error('Error deleting blog post:', err);
    }
  };

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const getImageUrl = (img?: string) => {
    if (!img) return 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop';
    if (img.startsWith('http')) return img;
    const backendUrl = API_URL.replace('/api', '');
    return `${backendUrl}${img}`;
  };

  const getAvatarUrl = (img?: string, username?: string) => {
    if (!img) return `https://api.dicebear.com/7.x/initials/svg?seed=${username || 'user'}`;
    if (img.startsWith('http')) return img;
    const backendUrl = API_URL.replace('/api', '');
    return `${backendUrl}${img}`;
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (errorMsg || !blog) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-destructive">Error</h2>
        <p className="mt-2 text-muted-foreground">{errorMsg || 'Failed to load blog details'}</p>
        <Link to="/blogs" className="mt-6 inline-flex items-center gap-2 text-primary font-semibold">
          <ArrowLeft className="h-4 w-4" /> Back to Blogs
        </Link>
      </div>
    );
  }

  const isPostOwner = user && blog.author._id === user._id;
  const isAdmin = user && user.role === 'admin';

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        
        {/* Back Button */}
        <Link to="/blogs" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Feed
        </Link>

        {/* Blog Post Layout */}
        <article className="space-y-6">
          {/* Category & Post Actions */}
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              {blog.category}
            </span>
            {(isPostOwner || isAdmin) && (
              <div className="flex gap-2">
                <Link
                  to={`/edit/${blog._id}`}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold hover:bg-secondary transition-colors"
                >
                  Edit Post
                </Link>
                <button
                  onClick={handleDeletePost}
                  className="rounded-lg bg-destructive/10 px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/20 transition-colors"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          <h1 className="text-3xl font-extrabold sm:text-4xl lg:text-5xl text-foreground font-display leading-tight">
            {blog.title}
          </h1>

          {/* Author metadata header */}
          <div className="flex flex-wrap items-center gap-4 py-4 border-y border-border/60 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <img
                src={getAvatarUrl(blog.author.profileImage, blog.author.username)}
                alt={blog.author.username}
                className="h-8 w-8 rounded-full border border-border object-cover"
              />
              <div>
                <p className="font-semibold text-foreground leading-none">{blog.author.username}</p>
                <span className="text-[10px] text-muted-foreground">{blog.author.role === 'admin' ? 'Admin' : 'Author'}</span>
              </div>
            </div>
            <span className="text-muted-foreground/45">•</span>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
            <span className="text-muted-foreground/45">•</span>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{blog.readingTime} min read</span>
            </div>
          </div>

          {/* Cover Image */}
          <div className="overflow-hidden rounded-2xl border border-border aspect-[21/9] bg-muted shadow-sm">
            <img
              src={getImageUrl(blog.image)}
              alt={blog.title}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Markdown Content */}
          <div className="py-6">
            <SimpleMarkdown content={blog.content} />
          </div>

          {/* Like Interaction Button */}
          <div className="flex items-center justify-between border-t border-border pt-6">
            <button
              onClick={handleLikeToggle}
              className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-all border ${
                isLiked
                  ? 'bg-red-500/10 border-red-500/35 text-red-500'
                  : 'bg-card border-border text-muted-foreground hover:text-foreground'
              }`}
            >
              <Heart className={`h-4.5 w-4.5 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{isLiked ? 'Liked' : 'Like'} ({likesCount})</span>
            </button>

            <span className="text-xs text-muted-foreground">
              Support this writer with a like
            </span>
          </div>
        </article>

        {/* Author Bio Card */}
        {blog.author.bio && (
          <div className="mt-12 p-6 rounded-2xl border border-border bg-card/40 flex items-start gap-4">
            <img
              src={getAvatarUrl(blog.author.profileImage, blog.author.username)}
              alt={blog.author.username}
              className="h-12 w-12 rounded-full object-cover border"
            />
            <div className="space-y-1">
              <h4 className="font-bold text-foreground">Written by {blog.author.username}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{blog.author.bio}</p>
            </div>
          </div>
        )}

        {/* Comments Section */}
        <section className="mt-16 space-y-8">
          <div className="border-t border-border pt-8">
            <h3 className="text-xl font-bold text-foreground font-display">
              Comments ({comments.length})
            </h3>
          </div>

          {/* Write comment input */}
          {user ? (
            <form onSubmit={handleCommentSubmit} className="flex gap-3">
              <img
                src={getAvatarUrl(user.profileImage, user.username)}
                alt={user.username}
                className="h-9 w-9 rounded-full border shrink-0 object-cover"
              />
              <div className="flex-1 space-y-2">
                <textarea
                  rows={3}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Share your thoughts about this post..."
                  className="w-full rounded-xl border border-border bg-card/60 p-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                  required
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={commentSubmitting}
                    className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/95 disabled:opacity-50"
                  >
                    {commentSubmitting ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
                    ) : (
                      <>
                        <Send className="h-3 w-3" /> Post Comment
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-border bg-secondary/30 p-4 text-center text-sm">
              Please{' '}
              <Link to="/login" className="font-semibold text-primary">
                Sign In
              </Link>{' '}
              to join the discussion and post comments.
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-sm text-muted-foreground italic text-center py-6">No comments yet. Write the first comment!</p>
            ) : (
              <AnimatePresence>
                {comments.map((comment) => {
                  const isCommentOwner = user && comment.userId?._id === user._id;
                  const isBlogOwner = user && blog.author._id === user._id;
                  const canDelete = isCommentOwner || isBlogOwner || isAdmin;

                  return (
                    <motion.div
                      key={comment._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-4 rounded-xl border border-border bg-card/50 flex gap-3 group"
                    >
                      <img
                        src={getAvatarUrl(comment.userId?.profileImage, comment.userId?.username)}
                        alt={comment.userId?.username || 'user'}
                        className="h-8 w-8 rounded-full border shrink-0 object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-foreground">
                              {comment.userId?.username || 'Deleted User'}
                            </span>
                            {comment.userId?._id === blog.author._id && (
                              <span className="rounded bg-primary/10 px-1 py-0.5 text-[9px] font-bold text-primary">
                                Author
                              </span>
                            )}
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(comment.createdAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                          {canDelete && (
                            <button
                              onClick={() => handleCommentDelete(comment._id)}
                              className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity p-1"
                              title="Delete comment"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed break-words whitespace-pre-line">
                          {comment.commentText}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Details;
