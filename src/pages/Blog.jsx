import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { posts } from '@content/posts';
import { hasDraftsParam } from '../utils/drafts';
import Layout from '../components/layout/Layout';
import SearchBar from '../components/common/SearchBar';
import BlogGrid from '../components/blog/BlogGrid';
import PageMetadata from '../components/analytics/PageMetadata';
import config from '@config';

function Blog() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchParams] = useSearchParams();
  const showDrafts = hasDraftsParam(searchParams);
  const visiblePosts = showDrafts ? posts : posts.filter(post => !post.draft);

  // Filter posts based on search query
  const filteredPosts = visiblePosts.filter(post => {
    if (!searchQuery) return true;

    const query = searchQuery.toLowerCase();
    return (
      post.title.toLowerCase().includes(query) ||
      post.excerpt?.toLowerCase().includes(query) ||
      post.category?.toLowerCase().includes(query) ||
      post.tags?.some(tag => tag.toLowerCase().includes(query))
    );
  });

  if (visiblePosts.length === 0) {
    return (
      <Layout>
        <PageMetadata title="Blog" description={config.description} canonicalPath="/" noindex={showDrafts} />
        <div className="no-posts-container">
          <p className="no-posts">No posts yet. Run <code>npx blog-engine process</code> to generate posts.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <PageMetadata title="Blog" description={config.description} canonicalPath="/" noindex={showDrafts} />
      <div className="search-section">
        <h2 className="page-title">Blog</h2>
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
        {showDrafts && <p className="drafts-notice">Draft preview: these posts are hidden without <code>?drafts</code>.</p>}
      </div>

      <div className="container">
        <BlogGrid posts={filteredPosts} />
      </div>
    </Layout>
  );
}

export default Blog;
