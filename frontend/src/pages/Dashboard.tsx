import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { useForm } from 'react-hook-form';
import { FileText, Heart, MessageSquare, Camera, Edit, Trash2, Award, ExternalLink } from 'lucide-react';

interface Blog {
  _id: string;
  title: string;
  category: string;
  likes: string[];
  createdAt: string;
}

interface Comment {
  _id: string;
  blogId: {
    _id: string;
    title: string;
  };
  commentText: string;
  createdAt: string;
}

export const Dashboard: React.FC = () => {
  const { user, updateProfile } = useAuth();

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingContent, setLoadingContent] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'comments' | 'settings'>('posts');

  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');
  const [profileErrorMsg, setProfileErrorMsg] = useState('');
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: user?.username || '',
      bio: user?.bio || '',
      password: '',
    },
  });

  useEffect(() => {
    if (user) {
      setValue('username', user.username);
      setValue('bio', user.bio || '');
    }
  }, [user, setValue]);

  const fetchUserData = async () => {
    if (!user) return;
    setLoadingContent(true);
    try {
      // Fetch posts written by current user
      const blogsRes = await api.get(`/blogs?author=${user._id}`);
      setBlogs(blogsRes.data.blogs || []);

      // Fetch all comments in database (we can filter for user's comments in frontend or have backend help, but we'll fetch general comment listing or mock comment fetching for dashboard)
      // To get comment history, let's fetch comments where commenter is current user
      // Wait, we can fetch all comments and filter, or just fetch if there's an API, or comment collection search. Let's fetch comments from backend.
      // Wait, how can we fetch user's comment history? Let's check comment routes. We only have GET /api/comments/:blogId.
      // Let's implement a dashboard endpoint or just fetch comments for each of user's blogs!
      // Yes, we can fetch comments for all of the user's blogs to show recent comments on their posts! That's actually much more useful for a dashboard!
      // Let's call them "Comments on my posts". Let's gather comments.
      const userBlogIds = (blogsRes.data.blogs || []).map((b: Blog) => b._id);
      const commentsAccumulator: Comment[] = [];
      
      for (const blogId of userBlogIds) {
        const commRes = await api.get(`/comments/${blogId}`);
        if (commRes.data) {
          commentsAccumulator.push(...commRes.data);
        }
      }
      setComments(commentsAccumulator);
    } catch (error) {
      console.error('Error fetching dashboard content:', error);
    } finally {
      setLoadingContent(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setProfileErrorMsg('Avatar size must be under 2MB');
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onUpdateProfileSubmit = async (values: any) => {
    setProfileSuccessMsg('');
    setProfileErrorMsg('');
    setProfileSubmitting(true);

    const formData = new FormData();
    formData.append('username', values.username);
    formData.append('bio', values.bio);
    if (values.password) {
      formData.append('password', values.password);
    }
    if (selectedFile) {
      formData.append('profileImage', selectedFile);
    }

    try {
      await updateProfile(formData);
      setProfileSuccessMsg('Profile updated successfully!');
      setValue('password', '');
    } catch (err: any) {
      console.error(err);
      setProfileErrorMsg(err.message || 'Failed to update profile');
    } finally {
      setProfileSubmitting(false);
    }
  };

  const handlePostDelete = async (blogId: string) => {
    if (!confirm('Are you sure you want to delete this blog post and all of its comments?')) return;
    try {
      await api.delete(`/blogs/${blogId}`);
      setBlogs((prev) => prev.filter((b) => b._id !== blogId));
      setComments((prev) => prev.filter((c) => c.blogId._id !== blogId));
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  const handleCommentDelete = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const getAvatarUrl = (img?: string) => {
    if (!img) return `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username || 'user'}`;
    if (img.startsWith('http')) return img;
    const backendUrl = API_URL.replace('/api', '');
    return `${backendUrl}${img}`;
  };

  // Calculate statistics
  const totalLikes = blogs.reduce((sum, b) => sum + (b.likes?.length || 0), 0);

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Dashboard Header Banner */}
        <div className="rounded-3xl border border-border bg-card/65 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 mb-10 glass">
          <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
            <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-primary bg-secondary">
              <img
                src={getAvatarUrl(user?.profileImage)}
                alt={user?.username}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <h1 className="text-2xl font-extrabold text-foreground font-display">{user?.username}</h1>
                {user?.role === 'admin' && (
                  <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold text-indigo-500 flex items-center gap-1 border border-indigo-500/25">
                    <Award className="h-3 w-3" /> Admin
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1 truncate max-w-sm">
                {user?.bio || 'No bio written yet. Edit profile settings to add your bio.'}
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <Link
              to="/create"
              className="rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/95 transition-all shadow-sm"
            >
              Write New Blog
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:bg-secondary transition-colors"
              >
                Go to Admin
              </Link>
            )}
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4">
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{blogs.length}</p>
              <p className="text-xs text-muted-foreground font-medium uppercase">Blogs Published</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4">
            <div className="rounded-xl bg-red-500/10 p-3 text-red-500">
              <Heart className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{totalLikes}</p>
              <p className="text-xs text-muted-foreground font-medium uppercase">Likes Received</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4">
            <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-500">
              <MessageSquare className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{comments.length}</p>
              <p className="text-xs text-muted-foreground font-medium uppercase">Recent Comments</p>
            </div>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="border-b border-border mb-8">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('posts')}
              className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                activeTab === 'posts'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              My Posts ({blogs.length})
            </button>
            <button
              onClick={() => setActiveTab('comments')}
              className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                activeTab === 'comments'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Comments on My Posts ({comments.length})
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
                activeTab === 'settings'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Profile Settings
            </button>
          </div>
        </div>

        {/* Tab Contents */}
        <div>
          {loadingContent ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : (
            <>
              {/* 1. Posts Tab */}
              {activeTab === 'posts' && (
                <div className="space-y-4">
                  {blogs.length === 0 ? (
                    <div className="text-center py-20 border border-dashed rounded-3xl bg-card">
                      <FileText className="mx-auto h-10 w-10 text-muted-foreground" />
                      <h3 className="mt-3 text-base font-bold text-foreground">You haven't written any posts yet</h3>
                      <Link to="/create" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90">
                        Write your first blog
                      </Link>
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-border bg-secondary/20 text-xs font-semibold text-muted-foreground uppercase">
                              <th className="p-4">Post Title</th>
                              <th className="p-4">Category</th>
                              <th className="p-4">Likes</th>
                              <th className="p-4">Created Date</th>
                              <th className="p-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/60 text-sm text-foreground">
                            {blogs.map((blog) => (
                              <tr key={blog._id} className="hover:bg-secondary/15 transition-colors">
                                <td className="p-4 font-semibold">
                                  <Link to={`/blogs/${blog._id}`} className="hover:text-primary transition-colors flex items-center gap-1.5 max-w-sm truncate">
                                    {blog.title} <ExternalLink className="h-3 w-3 text-muted-foreground" />
                                  </Link>
                                </td>
                                <td className="p-4">
                                  <span className="rounded bg-secondary px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                                    {blog.category}
                                  </span>
                                </td>
                                <td className="p-4 font-medium flex items-center gap-1 mt-1 text-red-500">
                                  <Heart className="h-3.5 w-3.5 fill-red-500" /> {blog.likes?.length || 0}
                                </td>
                                <td className="p-4 text-muted-foreground text-xs">
                                  {new Date(blog.createdAt).toLocaleDateString()}
                                </td>
                                <td className="p-4 text-right space-x-2">
                                  <Link
                                    to={`/edit/${blog._id}`}
                                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-bold hover:bg-secondary text-foreground"
                                  >
                                    <Edit className="h-3 w-3" /> Edit
                                  </Link>
                                  <button
                                    onClick={() => handlePostDelete(blog._id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-destructive/10 px-2.5 py-1 text-xs font-bold text-destructive hover:bg-destructive/20"
                                  >
                                    <Trash2 className="h-3 w-3" /> Delete
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 2. Comments Tab */}
              {activeTab === 'comments' && (
                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic text-center py-10">No comments on your posts yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {comments.map((comment) => (
                        <div
                          key={comment._id}
                          className="p-4 rounded-xl border border-border bg-card flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                              On post:{' '}
                              <Link to={`/blogs/${comment.blogId?._id}`} className="font-semibold text-primary hover:underline">
                                "{comment.blogId?.title || 'Deleted post'}"
                              </Link>{' '}
                              • {new Date(comment.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-foreground font-medium italic">
                              "{comment.commentText}"
                            </p>
                          </div>
                          <button
                            onClick={() => handleCommentDelete(comment._id)}
                            className="rounded-lg bg-destructive/10 p-2 text-destructive hover:bg-destructive/20 transition-colors"
                            title="Remove comment"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 3. Settings Tab */}
              {activeTab === 'settings' && (
                <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-6 shadow-sm">
                  {profileSuccessMsg && (
                    <div className="rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-600 mb-6 font-semibold">
                      {profileSuccessMsg}
                    </div>
                  )}

                  {profileErrorMsg && (
                    <div className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive mb-6">
                      {profileErrorMsg}
                    </div>
                  )}

                  <form onSubmit={handleSubmit(onUpdateProfileSubmit)} className="space-y-5">
                    {/* Avatar Upload */}
                    <div className="flex flex-col items-center gap-3 border-b border-border pb-5 mb-5">
                      <div className="relative group">
                        <div className="h-24 w-24 overflow-hidden rounded-full border border-primary bg-secondary">
                          <img
                            src={profilePreview || getAvatarUrl(user?.profileImage)}
                            alt="Preview"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <label
                          htmlFor="settings-avatar-upload"
                          className="absolute bottom-0 right-0 rounded-full bg-primary p-2 text-primary-foreground cursor-pointer shadow-md hover:scale-105 transition-transform"
                        >
                          <Camera className="h-4 w-4" />
                          <input
                            id="settings-avatar-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <span className="text-xs text-muted-foreground">Change profile avatar</span>
                    </div>

                    <div>
                      <label htmlFor="settings-username" className="text-xs font-semibold text-muted-foreground uppercase">
                        Username
                      </label>
                      <input
                        id="settings-username"
                        type="text"
                        required
                        {...register('username', { required: 'Username is required' })}
                        className="w-full rounded-xl border border-border bg-background py-2 px-3 text-sm outline-none mt-1 focus:border-primary"
                      />
                    </div>

                    <div>
                      <label htmlFor="settings-bio" className="text-xs font-semibold text-muted-foreground uppercase">
                        Bio Description
                      </label>
                      <textarea
                        id="settings-bio"
                        rows={3}
                        {...register('bio')}
                        className="w-full rounded-xl border border-border bg-background py-2 px-3 text-sm outline-none mt-1 focus:border-primary resize-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="settings-password" className="text-xs font-semibold text-muted-foreground uppercase">
                        New Password (Leave blank to keep current)
                      </label>
                      <input
                        id="settings-password"
                        type="password"
                        {...register('password', {
                          minLength: { value: 6, message: 'Password must be at least 6 characters' },
                        })}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-border bg-background py-2 px-3 text-sm outline-none mt-1 focus:border-primary"
                      />
                      {errors.password && (
                        <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={profileSubmitting}
                      className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 disabled:opacity-50 flex justify-center mt-6"
                    >
                      {profileSubmitting ? (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
                      ) : (
                        'Save Changes'
                      )}
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
