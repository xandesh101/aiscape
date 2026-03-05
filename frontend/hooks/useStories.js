"use client";

import { useState, useEffect } from "react";
import { API_URL } from "../lib/constants";

/**
 * Manages all story-related state and API calls.
 * Returns everything the Home component needs to render.
 */
export function useStories() {
  const [stories, setStories]           = useState([]);
  const [storiesLoading, setStoriesLoading] = useState(true);
  const [selectedStory, setSelectedStory]   = useState(null);
  const [chainData, setChainData]           = useState(null);
  const [summary, setSummary]               = useState("");
  const [loading, setLoading]               = useState(false);

  // ── 1. Fetch trending stories on mount ──────────────────────────────────────
  useEffect(() => {
    fetch(`${API_URL}/api/trending`)
      .then(r => r.json())
      .then(data => { setStories(data); setStoriesLoading(false); })
      .catch(() => setStoriesLoading(false));
  }, []);

  // ── 2. Deep-link: restore ?story=&node= state ────────────────────────────────
  //    Returns the nodeCategory so the caller can auto-open the right panel node.
  const [deepLinkNode, setDeepLinkNode] = useState(null);

  useEffect(() => {
    if (storiesLoading || stories.length === 0) return;
    const params    = new URLSearchParams(window.location.search);
    const storyId   = params.get("story");
    const nodeCategory = params.get("node");
    if (!storyId) return;

    const story = stories.find(s => s.id === storyId);
    if (!story) return;

    setSelectedStory(story);
    setLoading(true);

    const reqParams = new URLSearchParams({
      story_title:   story.title,
      story_summary: story.summary  || "",
      story_url:     story.url      || "",
    });

    fetch(`${API_URL}/api/chain/${story.id}?${reqParams}`)
      .then(r => r.json())
      .then(data => {
        setChainData(data);
        setSummary(data.summary);
        if (nodeCategory) setDeepLinkNode(nodeCategory);
      })
      .catch(() => setSummary("Could not generate connections."))
      .finally(() => setLoading(false));
  }, [storiesLoading, stories]);

  // ── 3. Handle story click ────────────────────────────────────────────────────
  const handleStoryClick = async (story) => {
    if (loading) return;
    setSelectedStory(story);
    setChainData(null);
    setSummary("");
    setLoading(true);
    setDeepLinkNode(null);

    try {
      const params = new URLSearchParams({
        story_title:   story.title,
        story_summary: story.summary  || "",
        story_url:     story.url      || "",
      });
      const res  = await fetch(`${API_URL}/api/chain/${story.id}?${params}`);
      const data = await res.json();
      setChainData(data);
      setSummary(data.summary);
    } catch {
      setSummary("Could not generate connections.");
    } finally {
      setLoading(false);
    }
  };

  return {
    stories,
    storiesLoading,
    selectedStory,
    chainData,
    summary,
    loading,
    deepLinkNode,
    handleStoryClick,
  };
}
