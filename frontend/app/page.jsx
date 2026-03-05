"use client";

import { useState, useEffect } from "react";
import { useStories }        from "../hooks/useStories";
import Sidebar               from "../components/sidebar/Sidebar";
import Constellation         from "../components/constellation/Constellation";
import GhostConstellation    from "../components/constellation/GhostConstellation";
import CanvasLoader          from "../components/constellation/CanvasLoader";
import DetailPanel           from "../components/panel/DetailPanel";
import SummaryBar            from "../components/ui/SummaryBar";
import FullPageLoader        from "../components/ui/FullPageLoader";
import CoachOverlay          from "../components/ui/CoachOverlay";

export default function Home() {
  const {
    stories, storiesLoading,
    selectedStory, chainData, summary, loading,
    deepLinkNode, handleStoryClick,
  } = useStories();

  const [selectedNode, setSelectedNode] = useState(null);
  const [panelWidth, setPanelWidth]     = useState(480);
  const [showCoach, setShowCoach]       = useState(false);

  // First-run coach
  useEffect(() => {
    if (!localStorage.getItem("aiscape_toured")) setShowCoach(true);
  }, []);
  const dismissCoach = () => { localStorage.setItem("aiscape_toured", "1"); setShowCoach(false); };

  // Auto-open panel node from deep link
  useEffect(() => {
    if (!deepLinkNode || !chainData) return;
    const match = chainData.nodes?.find(n => n.data?.category === deepLinkNode);
    if (match) setSelectedNode(match);
  }, [deepLinkNode, chainData]);

  // Reset selected node when switching stories
  const onStoryClick = (story) => { setSelectedNode(null); handleStoryClick(story); };

  if (storiesLoading) return <FullPageLoader />;

  return (
    <div style={{ display: "flex", height: "100vh", background: "#faf8f4", color: "#1a1a1a", fontFamily: "'DM Sans', -apple-system, sans-serif" }}>

      <Sidebar stories={stories} selectedStory={selectedStory} onStoryClick={onStoryClick} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        <SummaryBar selectedStory={selectedStory} loading={loading} summary={summary} />

        {/* Canvas */}
        <div style={{ flex: 1, overflow: "hidden", position: "relative", background: "#faf8f4" }}>
          {!selectedStory && <GhostConstellation topStory={stories[0]} />}
          {selectedStory && loading && <CanvasLoader storyTitle={selectedStory.title} />}
          {chainData && !loading && (
            <div style={{
              position: "absolute", inset: 0,
              paddingRight: selectedNode ? `${panelWidth + 10}px` : "0",
              transition: "padding-right 0.25s ease",
            }}>
              <Constellation
                nodes={chainData.nodes}
                edges={chainData.edges}
                selectedId={selectedNode?.id}
                onSelect={setSelectedNode}
                triggerUrl={selectedStory?.url}
              />
            </div>
          )}
        </div>
      </div>

      <DetailPanel
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
        storyId={selectedStory?.id}
        panelWidth={panelWidth}
        onResize={setPanelWidth}
      />

      {showCoach && <CoachOverlay onDismiss={dismissCoach} />}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;900&display=swap');
        @keyframes pulse      { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.3;transform:scale(1.5)} }
        @keyframes slideIn    { from{transform:translateX(30px);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes coachIn    { from{opacity:0;transform:translateY(8px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes ringPulse  { 0%{transform:scale(0.8);opacity:0.6} 100%{transform:scale(2.2);opacity:0} }
        @keyframes skeletonPulse { 0%,100%{opacity:1} 50%{opacity:0.45} }
        @keyframes fadeIn     { from{opacity:0} to{opacity:1} }
        * { box-sizing: border-box; }
        .drag-grip { opacity: 0; }
        div:hover > .drag-grip { opacity: 1 !important; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #e8e0d0; border-radius: 2px; }
      `}</style>
    </div>
  );
}
