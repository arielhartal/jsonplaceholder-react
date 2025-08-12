import React, { useEffect, useMemo, useState, useContext, createContext } from "react";
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";

const API = {
  async getPosts(signal) {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts", { signal });
    if (!res.ok) throw new Error("Failed to fetch posts");
    return res.json();
  },
  async getPost(id, signal) {
    const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, { signal });
    if (!res.ok) throw new Error("Failed to fetch post");
    return res.json();
  },
  async getComments(postId, signal) {
    const res = await fetch(`https://jsonplaceholder.typicode.com/comments?postId=${postId}`, { signal });
    if (!res.ok) throw new Error("Failed to fetch comments");
    return res.json();
  },
  async createPost(payload) {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to create post");
    return res.json();
  },
};

// -------------------- Posts Context --------------------
const PostsContext = createContext(null);
function usePosts() {
  const ctx = useContext(PostsContext);
  if (!ctx) throw new Error("usePosts must be used within <PostsProvider>");
  return ctx;
}

function PostsProvider({ children }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    API.getPosts(ctrl.signal)
      .then((data) => setPosts(data))
      .catch((e) => setError(e.message || "Unknown error"))
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, []);

  const value = useMemo(() => ({ posts, setPosts, loading, error }), [posts, loading, error]);
  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>;
}

// -------------------- UI Primitives --------------------
function Header() {
  return (
    <header className="sticky top-0 z-10 backdrop-blur bg-white/70 border-b">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-bold text-xl">React Posts</Link>
        <nav className="flex items-center gap-3">
          <Link className="px-3 py-1.5 rounded-xl border hover:shadow" to="/">Home</Link>
          <Link className="px-3 py-1.5 rounded-xl bg-black text-white hover:shadow" to="/new">+ New Post</Link>
        </nav>
      </div>
    </header>
  );
}

function Container({ children }) {
  return <div className="max-w-5xl mx-auto px-4 py-6">{children}</div>;
}

function Card({ children }) {
  return (
    <div className="rounded-2xl border p-4 shadow-sm hover:shadow-md transition bg-white">{children}</div>
  );
}

function Input(props) {
  return (
    <input
      {...props}
      className={
        "w-full rounded-xl border border-gray-300 px-3 py-2 bg-white text-black placeholder-gray-400 outline-none focus:ring-2 focus:ring-black/30 " +
        (props.className || "")
      }
    />
  );
}

function Textarea(props) {
  return (
    <textarea
      {...props}
      className={
        "w-full rounded-xl border border-gray-300 px-3 py-2 bg-white text-black placeholder-gray-400 outline-none focus:ring-2 focus:ring-black/30 min-h-[120px] resize-vertical " +
        (props.className || "")
      }
    />
  );
}


function Button({ children, variant = "solid", ...rest }) {
  const base = "px-4 py-2 rounded-xl border transition disabled:opacity-60";
  const styles = {
    solid: "bg-black text-white hover:shadow",
    ghost: "bg-white hover:bg-black/5",
  };
  return (
    <button className={`${base} ${styles[variant]}`} {...rest}>
      {children}
    </button>
  );
}

function EmptyState({ title = "Nothing here", subtitle }) {
  return (
    <div className="text-center py-16 border rounded-2xl">
      <h3 className="text-lg font-semibold">{title}</h3>
      {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
}

function Skeleton({ lines = 3 }) {
  return (
    <div className="animate-pulse space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-4 bg-gray-200 rounded" />
      ))}
    </div>
  );
}

// -------------------- Pages --------------------
function HomePage() {
  const { posts, loading, error } = usePosts();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => p.title.toLowerCase().includes(q));
  }, [query, posts]);

  return (
    <Container>
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Search by title</label>
        <Input
          placeholder="Try typing 'sunt' or 'qui'"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading && (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}><Skeleton lines={6} /></Card>
          ))}
        </div>
      )}

      {error && <EmptyState title="Could not load posts" subtitle={error} />}

      {!loading && !error && (
        filtered.length ? (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            {filtered.map((post) => (
              <Link key={post.id} to={`/posts/${post.id}`} className="block">
                <Card>
                  <h3 className="font-semibold text-lg mb-1 line-clamp-2">{post.title}</h3>
                  <p className="text-gray-600 line-clamp-3">{post.body}</p>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="No posts match your search" />
        )
      )}
    </Container>
  );
}

function PostDetailPage() {
  const { id } = useParams();
  const { posts } = usePosts();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const local = posts.find(p => String(p.id) === String(id));

  useEffect(() => {
    if (local && local._local) {
      setPost(local);
      setComments([]);
      setLoading(false);
      setError("");
      return;
    }

    const ctrl = new AbortController();
    setLoading(true);
    Promise.all([
      API.getPost(id, ctrl.signal),
      API.getComments(id, ctrl.signal),
    ])
      .then(([p, c]) => {
        setPost(p);
        setComments(c);
      })
      .catch((e) => {
        if (local) {
          setPost(local);
          setComments([]);
        } else {
          setError(e.message || "Unknown error");
        }
      })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [id, local]);

  return (
    <Container>
      {loading && (
        <Card>
          <Skeleton lines={2} />
          <div className="h-4" />
          <Skeleton lines={6} />
        </Card>
      )}
      {error && <EmptyState title="Could not load post" subtitle={error} />}
      {!loading && !error && post && (
        <div className="space-y-4">
          <Card>
            <h1 className="text-2xl font-bold mb-2">{post.title}</h1>
            {post._local && (
              <p className="text-sm text-gray-500 mt-1">
                This post was created locally for demo purposes (JSONPlaceholder doesn’t persist new posts).
              </p>
            )}
            <p className="text-gray-700 whitespace-pre-wrap">{post.body}</p>
          </Card>

          <Card>
            <h2 className="text-xl font-semibold mb-3">Comments</h2>
            {comments.length ? (
              <ul className="space-y-3">
                {comments.map((c) => (
                  <li key={c.id} className="border rounded-xl p-3">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-sm text-gray-500">{c.email}</div>
                    <p className="mt-2 text-gray-700">{c.body}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No comments.</p>
            )}
          </Card>
        </div>
      )}
    </Container>
  );
}

function NewPostPage() {
  const { setPosts } = usePosts();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !body.trim()) {
      setError("Please fill in title and body.");
      return;
    }
    setSubmitting(true);
    try {
      const created = await API.createPost({ title, body, userId: 1 });
      const localId = `local-${Date.now()}`;
      const newPost = { id: localId, title, body, _local: true };
      setPosts((prev) => [newPost, ...prev]);
      navigate(`/posts/${newPost.id}`);
    } catch (e) {
      setError(e.message || "Failed to create post");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container>
      <Card>
        <h1 className="text-2xl font-bold mb-4">Create a New Post</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., My first post" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Body</label>
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write something..." />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save Post"}</Button>
            <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </Card>
    </Container>
  );
}

// -------------------- App Shell --------------------
function AppShell() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/new" element={<NewPostPage />} />
        <Route path="/posts/:id" element={<PostDetailPage />} />
        <Route path="*" element={<Container><EmptyState title="404 Not Found" /></Container>} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <PostsProvider>
        <AppShell />
      </PostsProvider>
      <footer className="mt-10 py-8 text-center text-xs text-gray-500">
        Built with React, React Router, and the JSONPlaceholder API.
      </footer>
    </div>
  );
}
