import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { Users, FileText, MessageSquare, Trash2, ShieldAlert, Calendar, BarChart2 } from 'lucide-react';

interface UserItem {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
}

interface TopBlog {
  _id: string;
  title: string;
  author: {
    username: string;
  };
  category: string;
  likes: string[];
}

interface StatsData {
  totals: {
    users: number;
    blogs: number;
    comments: number;
  };
  categoryStats: Array<{ _id: string; count: number }>;
  topBlogs: TopBlog[];
  recentUsers: UserItem[];
}

export const Admin: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [usersList, setUsersList] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'stats' | 'users'>('stats');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);

      const usersRes = await api.get('/admin/users');
      setUsersList(usersRes.data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Access denied. Administrator privileges required.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUserDelete = async (userId: string) => {
    if (userId === user?._id) {
      alert('You cannot delete your own admin account.');
      return;
    }
    if (!confirm('Are you sure you want to permanently delete this user? This will delete all of their blogs, comments, and likes from the platform.')) return;

    try {
      await api.delete(`/admin/users/${userId}`);
      setUsersList((prev) => prev.filter((u) => u._id !== userId));
      // Refresh statistics
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
      alert('Failed to delete user');
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
        <ShieldAlert className="mx-auto h-12 w-12 text-destructive" />
        <h2 className="text-xl font-bold text-foreground">Unauthorized Access</h2>
        <p className="text-muted-foreground text-sm">{errorMsg}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-display flex items-center gap-2">
             Admin Control Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor platform metrics, manage users, and moderate content.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex gap-4 border-b border-border mb-8">
          <button
            onClick={() => setActiveSubTab('stats')}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
              activeSubTab === 'stats'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            System Metrics & Stats
          </button>
          <button
            onClick={() => setActiveSubTab('users')}
            className={`pb-4 text-sm font-semibold border-b-2 transition-all ${
              activeSubTab === 'users'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            User Moderation ({usersList.length})
          </button>
        </div>

        {/* Tab content */}
        <div>
          {/* 1. Stats view */}
          {activeSubTab === 'stats' && stats && (
            <div className="space-y-8">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stats.totals.users}</p>
                    <p className="text-xs text-muted-foreground font-medium uppercase">Total Members</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4">
                  <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-500">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stats.totals.blogs}</p>
                    <p className="text-xs text-muted-foreground font-medium uppercase">Total Blogs</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 flex items-center gap-4">
                  <div className="rounded-xl bg-purple-500/10 p-3 text-purple-500">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stats.totals.comments}</p>
                    <p className="text-xs text-muted-foreground font-medium uppercase">Total Comments</p>
                  </div>
                </div>
              </div>

              {/* Data breakdowns grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Popular posts table */}
                <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    Top Liked Blogs
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground pb-2">
                          <th className="pb-2 font-semibold">Title</th>
                          <th className="pb-2 font-semibold">Author</th>
                          <th className="pb-2 font-semibold">Likes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40 text-foreground">
                        {stats.topBlogs.map((b) => (
                          <tr key={b._id} className="hover:bg-secondary/10">
                            <td className="py-2.5 font-semibold truncate max-w-xs">{b.title}</td>
                            <td className="py-2.5 text-muted-foreground">{b.author?.username || 'deleted'}</td>
                            <td className="py-2.5 font-bold text-primary">{b.likes?.length || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Category statistics */}
                <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    <BarChart2 className="h-4 w-4 text-indigo-500" /> Category Distribution
                  </h3>
                  <div className="space-y-3">
                    {stats.categoryStats.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">No category data yet.</p>
                    ) : (
                      stats.categoryStats.map((c) => {
                        const totalBlogs = stats.totals.blogs || 1;
                        const percentage = Math.round((c.count / totalBlogs) * 100);
                        return (
                          <div key={c._id} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold">
                              <span>{c._id}</span>
                              <span className="text-muted-foreground">{c.count} ({percentage}%)</span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                              <div
                                className="h-full rounded-full bg-primary"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Users table */}
          {activeSubTab === 'users' && (
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border bg-secondary/20 text-xs font-semibold text-muted-foreground uppercase">
                      <th className="p-4">Username</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Joined Date</th>
                      <th className="p-4">Role</th>
                      <th className="p-4 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-foreground">
                    {usersList.map((u) => (
                      <tr key={u._id} className="hover:bg-secondary/15 transition-colors">
                        <td className="p-4 font-semibold">{u.username}</td>
                        <td className="p-4 text-muted-foreground">{u.email}</td>
                        <td className="p-4 text-xs text-muted-foreground flex items-center gap-1 mt-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                            u.role === 'admin'
                              ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                              : 'bg-secondary text-muted-foreground'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleUserDelete(u._id)}
                            disabled={u._id === user?._id || u.role === 'admin'}
                            className="inline-flex items-center gap-1 rounded-lg bg-destructive/10 px-2.5 py-1 text-xs font-bold text-destructive hover:bg-destructive/20 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="h-3 w-3" /> Remove User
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
      </div>
    </div>
  );
};

export default Admin;
