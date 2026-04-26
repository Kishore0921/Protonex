import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { motion } from 'framer-motion';

// Initialize mermaid config globally once
mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    primaryColor: '#ffffff',
    primaryBorderColor: '#e5e7eb',
    primaryTextColor: '#1a1a2e',
    lineColor: '#c96442',
    fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    fontSize: '14px',
  },
  flowchart: {
    padding: 20,
    nodeSpacing: 50,
    rankSpacing: 50,
    htmlLabels: false,
  },
  securityLevel: 'loose',
});

export default function MermaidViewer({ chart }) {
  const containerRef = useRef(null);
  const [svgContent, setSvgContent] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    if (!chart || !chart.includes('graph')) {
      if (isMounted) setError(true);
      return;
    }

    const renderChart = async () => {
      try {
        setError(false);
        // We use a unique ID for rendering so consecutive renders don't clash
        const id = `mermaid-chart-` + Math.random().toString(36).substr(2, 9);
        
        // Render the raw mermaid code into an SVG element
        const { svg } = await mermaid.render(id, chart);
        
        if (isMounted) {
          // Convert SVG strictly to Base64 Image to guarantee PDF Export alignment
          const base64Data = window.btoa(unescape(encodeURIComponent(svg)));
          const imgUrl = `data:image/svg+xml;base64,${base64Data}`;
          setSvgContent(imgUrl);
        }
      } catch (e) {
        console.error('Mermaid rendering failed:', e);
        if (isMounted) {
          setError(true);
        }
      }
    };

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#5a5f72', background: 'rgba(0,0,0,0.02)', borderRadius: '8px' }}>
        <p style={{ fontSize: '13px', fontStyle: 'italic' }}>Logic flow diagram could not be rendered.</p>
      </div>
    );
  }

  if (!svgContent) {
     return (
       <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
         <p style={{ fontSize: '12px', color: '#9ca3af' }}>Visualizing logic flow...</p>
       </div>
     );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      transition={{ duration: 0.5 }}
      style={{ width: '100%' }}
    >
      <img 
        src={svgContent} 
        alt="AI Logic Flow Architecture"
        style={{
          width: '100%',
          display: 'block',
          margin: '0 auto',
          objectFit: 'contain',
        }}
        className="mermaid-container"
      />
    </motion.div>
  );
}
