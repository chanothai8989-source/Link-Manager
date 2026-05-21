'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { AppHeader } from '@/components/app-header';
import { AddLinkDialog, type AddLinkDialogHandle } from '@/components/add-link-dialog';
import { StatsBar } from '@/components/stats-bar';
import { CategoryFilter } from '@/components/category-filter';
import { LinkCard } from '@/components/link-card';
import { EmptyState } from '@/components/empty-state';
import type { LinkItem, CategoryValue } from '@/lib/types';
import { toast } from 'sonner';

export default function LinkClient({ userId }: { userId: string }) {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryValue>('all');
  const addDialogRef = useRef<AddLinkDialogHandle>(null);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/links?userId=${userId}&limit=500`);
      if (res.ok) {
        const data = await res.json();
        setLinks(data.data || []);
      } else {
        toast.error('Failed to fetch links');
      }
    } catch (e) {
      console.error(e);
      toast.error('Error fetching links');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, [userId]);

  const filteredLinks = useMemo(() => {
    let result = links;

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter(link => link.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(link =>
        (link.name ?? '').toLowerCase().includes(query) ||
        (link.description ?? '').toLowerCase().includes(query) ||
        link.url.toLowerCase().includes(query)
      );
    }

    return result;
  }, [links, searchQuery, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: links.length,
      work: 0,
      personal: 0,
      learning: 0,
      design: 0,
      dev: 0,
      social: 0,
      other: 0,
    };
    
    links.forEach(link => {
      counts[link.category] = (counts[link.category] || 0) + 1;
    });
    
    return counts;
  }, [links]);

  const stats = useMemo(() => {
    const categories = new Set(links.map(link => link.category)).size;
    const sortedLinks = [...links].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const latestLink = sortedLinks[0];
    const latestDate = latestLink 
      ? new Date(latestLink.createdAt).toLocaleDateString()
      : null;
    
    return {
      totalLinks: links.length,
      totalCategories: categories,
      latestDate
    };
  }, [links]);

  const handleAddLink = async (linkData: Omit<LinkItem, 'id' | 'createdAt'>) => {
    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...linkData,
          userId
        })
      });

      if (res.ok) {
        toast.success('Link added successfully!');
        fetchLinks();
      } else {
        const err = await res.json();
        toast.error(err.error || 'Failed to add link');
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to add link');
    }
  };

  const handleDeleteLink = async (linkId: string) => {
    try {
      const res = await fetch(`/api/links?id=${linkId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        toast.success('Link deleted');
        setLinks(links.filter(link => link.id !== linkId));
      } else {
        toast.error('Failed to delete link');
      }
    } catch (e) {
      console.error(e);
      toast.error('Error deleting link');
    }
  };

  const hasFilters = searchQuery !== '' || selectedCategory !== 'all';

  return (
    <div className="min-h-screen bg-background">
      <AppHeader searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        {/* Header with title and action */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Your Links
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Organize and manage all your important links
            </p>
          </div>
          <AddLinkDialog ref={addDialogRef} onAdd={handleAddLink} />
        </div>

        {/* Stats */}
        {links.length > 0 && (
          <div className="mb-8">
            <StatsBar 
              totalLinks={stats.totalLinks}
              totalCategories={stats.totalCategories}
              latestDate={stats.latestDate}
            />
          </div>
        )}

        {/* Category filter */}
        {links.length > 0 && (
          <div className="mb-8">
            <CategoryFilter
              selected={selectedCategory}
              onChange={setSelectedCategory}
              counts={categoryCounts}
            />
          </div>
        )}

        {/* Links grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block animate-spin">
                <div className="size-8 border-4 border-muted-foreground border-t-foreground rounded-full" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Loading your links...</p>
            </div>
          </div>
        ) : filteredLinks.length === 0 ? (
          <EmptyState
            hasFilter={hasFilters}
            onAddClick={() => addDialogRef.current?.open?.()}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLinks.map(link => (
              <LinkCard
                key={link.id}
                link={link}
                onDelete={handleDeleteLink}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
