import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const Chart = ({ 
  data, 
  type = 'bar', 
  height = 200, 
  width = '100%',
  showGrid = true,
  showLabels = true,
  animate = true,
  className = '' 
}) => {
  const { isDarkMode } = useTheme();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    if (!data || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    // Set canvas size
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Clear canvas
    ctx.clearRect(0, 0, rect.width, height);

    const maxValue = Math.max(...data.map(d => d.value));
    const minValue = Math.min(...data.map(d => d.value));
    const range = maxValue - minValue || 1;
    
    const barWidth = (rect.width - 40) / data.length;
    const barSpacing = 10;
    const chartHeight = height - 60;
    const startX = 20;
    const startY = height - 30;

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = isDarkMode ? '#374151' : '#e5e7eb';
      ctx.lineWidth = 1;
      const gridLines = 5;
      
      for (let i = 0; i <= gridLines; i++) {
        const y = startY - (chartHeight * i / gridLines);
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(rect.width - 20, y);
        ctx.stroke();
      }
    }

    // Draw bars
    data.forEach((item, index) => {
      const x = startX + index * (barWidth + barSpacing);
      const barHeight = (item.value / maxValue) * chartHeight;
      const y = startY - barHeight;

      // Create gradient
      const gradient = ctx.createLinearGradient(x, y, x, startY);
      gradient.addColorStop(0, isDarkMode ? '#3b82f6' : '#60a5fa');
      gradient.addColorStop(1, isDarkMode ? '#1d4ed8' : '#3b82f6');

      ctx.fillStyle = gradient;
      
      if (animate) {
        // Animate bar height
        let currentHeight = 0;
        const targetHeight = barHeight;
        const animateBar = () => {
          currentHeight += targetHeight / 20;
          if (currentHeight < targetHeight) {
            ctx.clearRect(x, startY - currentHeight, barWidth, currentHeight);
            ctx.fillRect(x, startY - currentHeight, barWidth, currentHeight);
            animationRef.current = requestAnimationFrame(animateBar);
          } else {
            ctx.fillRect(x, y, barWidth, barHeight);
          }
        };
        animateBar();
      } else {
        ctx.fillRect(x, y, barWidth, barHeight);
      }

      // Draw labels
      if (showLabels) {
        ctx.fillStyle = isDarkMode ? '#9ca3af' : '#6b7280';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        
        // Value label
        ctx.fillText(item.value.toString(), x + barWidth / 2, y - 5);
        
        // Name label
        ctx.fillText(item.name, x + barWidth / 2, startY + 15);
      }
    });

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [data, height, showGrid, showLabels, animate, isDarkMode]);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        style={{ width, height }}
        className="rounded-lg"
      />
    </div>
  );
};

export default Chart; 