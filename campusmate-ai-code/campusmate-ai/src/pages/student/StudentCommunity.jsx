import { useMemo, useState } from 'react';
import {
  Users,
  MessageSquare,
  Rocket,
  UserPlus,
  BookOpen,
  Award,
  ThumbsUp,
  Send,
  Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCampusData } from '../../hooks/useCampusData';
import { createCollectionItem, updateCollectionItem } from '../../services/storageService';
import { formatDateTime, sanitizeMultiline, sanitizeText } from '../../utils/validators';
import { PageHeader, LoadingState, EmptyState, Modal } from '../../components/common/UIPrimitives';

const CATEGORIES = [
  { key: 'All', label: 'All Community Posts', icon: Users },
  { key: 'Academic Discussion', label: 'Discussion Forum', icon: MessageSquare },
  { key: 'Project Showcase', label: 'Project Showcase', icon: Rocket },
  { key: 'Find Teammates', label: 'Find Teammates', icon: UserPlus },
  { key: 'Study Group', label: 'Study Groups', icon: BookOpen },
  { key: 'Club Update', label: 'Clubs & Events', icon: Users },
  { key: 'Achievement', label: 'Achievements', icon: Award }
];

export default function StudentCommunity() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data, loading } = useCampusData(['forumPosts', 'campusEvents']);

  const [category, setCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [form, setForm] = useState({
    category: 'Academic Discussion',
    title: '',
    body: '',
    tags: '',
    maxMembers: 4
  });
  const [saving, setSaving] = useState(false);

  const posts = useMemo(() => {
    return (data.forumPosts || [])
      .filter((p) => category === 'All' || p.category === category)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [data.forumPosts, category]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    const title = sanitizeText(form.title, 150);
    const body = sanitizeMultiline(form.body, 2000);
    if (!title || !body) {
      showToast('Title and details are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const tags = form.tags
        .split(',')
        .map((t) => sanitizeText(t, 25))
        .filter(Boolean);
      const isGroup = ['Find Teammates', 'Study Group'].includes(form.category);
      await createCollectionItem('forumPosts', {
        category: form.category,
        title,
        body,
        tags,
        authorId: user.id,
        authorName: user.name,
        authorRole: user.role,
        department: user.department || 'CSE',
        upvotes: [user.id],
        replies: [],
        ...(isGroup ? { maxMembers: Number(form.maxMembers) || 4, members: [user.name] } : {})
      });
      setModalOpen(false);
      setForm({ category: 'Academic Discussion', title: '', body: '', tags: '', maxMembers: 4 });
      showToast('Published to Student Community!');
    } finally {
      setSaving(false);
    }
  };

  const toggleUpvote = async (post) => {
    const current = post.upvotes || [];
    const next = current.includes(user.id)
      ? current.filter((id) => id !== user.id)
      : [...current, user.id];
    await updateCollectionItem('forumPosts', post.id, { upvotes: next });
  };

  const toggleJoinGroup = async (post) => {
    const members = post.members || [];
    const isJoined = members.includes(user.name);
    if (!isJoined && post.maxMembers && members.length >= post.maxMembers) {
      showToast('Team/Group is already at capacity.', 'info');
      return;
    }
    const next = isJoined ? members.filter((m) => m !== user.name) : [...members, user.name];
    await updateCollectionItem('forumPosts', post.id, { members: next });
    showToast(isJoined ? 'Left group.' : `Joined "${post.title}"!`);
  };

  const handleReply = async (post) => {
    const text = sanitizeMultiline(replyDrafts[post.id] || '', 800);
    if (!text) return;
    const replies = [
      ...(post.replies || []),
      {
        id: `rep-${Date.now()}`,
        authorName: user.name,
        authorRole: user.role,
        text,
        createdAt: new Date().toISOString()
      }
    ];
    await updateCollectionItem('forumPosts', post.id, { replies });
    setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
    showToast('Reply posted.');
  };

  if (loading) return <LoadingState message="Loading Student Community..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Community, Projects & Study Groups"
        subtitle="Collaborate in academic discussions, showcase projects, recruit hackathon teammates, and follow club & achievement updates."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Community Post
          </button>
        }
      />

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                category === c.key
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-slate-700/80 bg-navy-900 text-slate-300 hover:border-blue-500/40'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Upcoming Club & Campus Event Highlights */}
      {(data.campusEvents || []).length > 0 && category === 'All' && (
        <div className="grid gap-3 md:grid-cols-2">
          {(data.campusEvents || []).slice(0, 2).map((evt) => (
            <div key={evt.id} className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                  Upcoming {evt.category} Event • {evt.organizer}
                </span>
                <p className="text-sm font-bold text-white mt-0.5">{evt.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{evt.date} • {evt.venue}</p>
              </div>
              <span className="font-mono text-xs text-blue-300 shrink-0">{(evt.rsvpUserIds || []).length} RSVPs</span>
            </div>
          ))}
        </div>
      )}

      {/* Feed */}
      {posts.length === 0 ? (
        <EmptyState icon={Users} title="No posts in this category" description="Start a thread, project showcase, or study group above." />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const upvoted = (post.upvotes || []).includes(user?.id);
            const hasTeam = Array.isArray(post.members);
            const isMember = hasTeam && post.members.includes(user?.name);
            return (
              <div key={post.id} className="glass-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="badge border border-blue-500/30 bg-blue-500/10 text-blue-300">
                        {post.category}
                      </span>
                      <span className="text-slate-400">
                        {post.authorName} ({post.department}) • {formatDateTime(post.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-white">{post.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleUpvote(post)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-mono ${
                        upvoted
                          ? 'border-blue-500 bg-blue-600/20 text-blue-200'
                          : 'border-slate-700 bg-navy-950/60 text-slate-300'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {(post.upvotes || []).length}
                    </button>
                    {hasTeam && (
                      <button
                        type="button"
                        onClick={() => toggleJoinGroup(post)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                          isMember ? 'btn-secondary' : 'btn-primary'
                        }`}
                      >
                        {isMember ? 'Joined' : 'Join'} ({post.members.length}/{post.maxMembers || 6})
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{post.body}</p>

                {(post.tags || []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span key={tag} className="rounded-md border border-slate-800 bg-navy-950/70 px-2 py-0.5 text-[11px] text-slate-400">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {hasTeam && post.members.length > 0 && (
                  <p className="text-xs text-slate-400">
                    Members: <span className="text-slate-200">{post.members.join(', ')}</span>
                  </p>
                )}

                {/* Replies */}
                <div className="border-t border-slate-800/80 pt-3 space-y-2.5">
                  {(post.replies || []).map((rep) => (
                    <div key={rep.id} className="rounded-lg border border-slate-800 bg-navy-950/60 px-3 py-2 text-xs">
                      <span className="font-semibold text-blue-300">{rep.authorName}</span>
                      <span className="text-slate-500 ml-2 font-mono">{formatDateTime(rep.createdAt)}</span>
                      <p className="text-slate-300 mt-1">{rep.text}</p>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[post.id] || ''}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      placeholder="Write a comment or reply..."
                      className="input-field py-1.5 text-xs flex-1"
                    />
                    <button type="button" onClick={() => handleReply(post)} className="btn-secondary text-xs py-1.5 px-3">
                      <Send className="h-3.5 w-3.5" />
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Post Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Community Post">
        <form onSubmit={handleCreatePost} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {CATEGORIES.filter((c) => c.key !== 'All').map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>
            </div>
            {['Find Teammates', 'Study Group'].includes(form.category) && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Max Team / Group Size</label>
                <input
                  type="number"
                  min="2"
                  max="20"
                  value={form.maxMembers}
                  onChange={(e) => setForm({ ...form, maxMembers: e.target.value })}
                  className="input-field"
                />
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Concise headline for your post"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
            <textarea
              rows={4}
              required
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="Share details, required tech stack, schedule, or project summary..."
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Tags (comma-separated)</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="AIML, Python, SPPU, Hackathon"
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Posting...' : 'Publish Post'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
