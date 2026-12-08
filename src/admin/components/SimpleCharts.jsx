import React, { useState } from 'react';

// 1. Smooth Area Chart
export function AreaChart({
  data = [],
  xKey = 'label',
  yKey = 'value',
  height = 220,
  color = '#0D47A1',
  fillColor = '#EBF3FF',
  valuePrefix = '',
  valueSuffix = '',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) return null;

  const values = data.map((d) => d[yKey] || 0);
  const minVal = 0;
  const maxVal = Math.max(...values, 1) * 1.15; // 15% headroom

  const width = 600;
  const paddingX = 40;
  const paddingY = 25;

  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  // Generate coordinate points
  const points = data.map((item, idx) => {
    const x = paddingX + (idx / (data.length - 1)) * chartW;
    const y = height - paddingY - (item[yKey] / maxVal) * chartH;
    return { x, y, item, idx };
  });

  // Construct SVG path string with curved bezier or straight lines
  const pathD = points.reduce((acc, pt, idx, arr) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[idx - 1];
    const cpX = (prev.x + pt.x) / 2;
    return `${acc} C ${cpX} ${prev.y}, ${cpX} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

  return (
    <div style={{ position: 'relative', width: '100%', userSelect: 'none' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: `${height}px`, overflow: 'visible' }}
      >
        <defs>
          <linearGradient id={`areaGrad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = height - paddingY - ratio * chartH;
          return (
            <g key={ratio}>
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="#F1F5F9"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={paddingX - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill="#94A3B8"
                fontWeight="500"
              >
                {valuePrefix}
                {Math.round(ratio * maxVal).toLocaleString()}
                {valueSuffix}
              </text>
            </g>
          );
        })}

        {/* Gradient area fill */}
        <path d={areaD} fill={`url(#areaGrad-${color.replace('#', '')})`} />

        {/* Stroke line */}
        <path d={pathD} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />

        {/* Data points & hover detection */}
        {points.map((pt) => {
          const isHovered = hoveredIdx === pt.idx;
          return (
            <g
              key={pt.idx}
              onMouseEnter={() => setHoveredIdx(pt.idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              {/* Invisible larger hit target */}
              <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />

              {/* Data circle */}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6 : 4}
                fill="#FFFFFF"
                stroke={color}
                strokeWidth={isHovered ? 3 : 2}
                style={{ transition: 'all 0.2s' }}
              />

              {/* X label */}
              <text
                x={pt.x}
                y={height - 6}
                textAnchor="middle"
                fontSize="11"
                fill={isHovered ? '#0F172A' : '#64748B'}
                fontWeight={isHovered ? '700' : '500'}
              >
                {pt.item[xKey]}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Hover Floating Tooltip */}
      {hoveredIdx !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${(points[hoveredIdx].x / width) * 100}%`,
            top: `${(points[hoveredIdx].y / height) * 100 - 35}%`,
            transform: 'translate(-50%, -100%)',
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 10,
          }}
        >
          <div>{points[hoveredIdx].item[xKey]}</div>
          <div style={{ color: '#60A5FA', fontSize: '13px' }}>
            {valuePrefix}
            {points[hoveredIdx].item[yKey].toLocaleString()}
            {valueSuffix}
          </div>
        </div>
      )}
    </div>
  );
}

// 2. Modern Bar Chart
export function BarChart({
  data = [],
  xKey = 'label',
  yKey = 'value',
  height = 200,
  barColor = '#0D47A1',
  hoverColor = '#00BFA5',
  valuePrefix = '',
  valueSuffix = '',
}) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) return null;

  const values = data.map((d) => d[yKey] || 0);
  const maxVal = Math.max(...values, 1) * 1.15;

  const width = 500;
  const paddingX = 30;
  const paddingY = 24;
  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;
  const barWidth = Math.min(28, (chartW / data.length) * 0.55);

  return (
    <div style={{ position: 'relative', width: '100%', userSelect: 'none' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: `${height}px`, overflow: 'visible' }}
      >
        {/* Horizontal gridlines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = height - paddingY - ratio * chartH;
          return (
            <g key={ratio}>
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="#F1F5F9"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={paddingX - 6}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill="#94A3B8"
                fontWeight="500"
              >
                {valuePrefix}
                {Math.round(ratio * maxVal).toLocaleString()}
                {valueSuffix}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((item, idx) => {
          const barHeight = (item[yKey] / maxVal) * chartH;
          const x = paddingX + (idx / (data.length - 1 || 1)) * (chartW - barWidth);
          const y = height - paddingY - barHeight;
          const isHovered = hoveredIdx === idx;

          return (
            <g
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              {/* Background slot */}
              <rect
                x={x}
                y={height - paddingY - chartH}
                width={barWidth}
                height={chartH}
                fill="#F8FAFC"
                rx="5"
              />

              {/* Foreground active bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={isHovered ? hoverColor : barColor}
                rx="5"
                style={{ transition: 'all 0.2s' }}
              />

              {/* X label */}
              <text
                x={x + barWidth / 2}
                y={height - 6}
                textAnchor="middle"
                fontSize="11"
                fill={isHovered ? '#0F172A' : '#64748B'}
                fontWeight={isHovered ? '700' : '500'}
              >
                {item[xKey]}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {hoveredIdx !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${((paddingX + (hoveredIdx / (data.length - 1 || 1)) * (chartW - barWidth) + barWidth / 2) / width) * 100}%`,
            top: '15px',
            transform: 'translateX(-50%)',
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {data[hoveredIdx][xKey]}: {valuePrefix}
          {data[hoveredIdx][yKey]}
          {valueSuffix}
        </div>
      )}
    </div>
  );
}

// 3. Segmented Donut Chart
export function DonutChart({
  data = [], // [{ label: 'Confirmed', value: 45, color: '#10B981' }]
  size = 180,
  strokeWidth = 22,
  centerLabel,
  centerValue,
}) {
  const total = data.reduce((sum, d) => sum + (d.value || 0), 0) || 1;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: `${size}px`, height: `${size}px`, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Base gray ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#F1F5F9"
            strokeWidth={strokeWidth}
          />

          {/* Segments */}
          {data.map((seg, idx) => {
            const strokeDasharray = `${(seg.value / total) * circumference} ${circumference}`;
            const strokeDashoffset = -currentOffset;
            currentOffset += (seg.value / total) * circumference;

            return (
              <circle
                key={idx}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={seg.color || '#0D47A1'}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ transition: 'stroke-dasharray 0.5s ease' }}
              />
            );
          })}
        </svg>

        {/* Center label */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A' }}>
            {centerValue !== undefined ? centerValue : total}
          </div>
          {centerLabel && (
            <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>
              {centerLabel}
            </div>
          )}
        </div>
      </div>

      {/* Legend list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {data.map((seg, idx) => {
          const percent = Math.round((seg.value / total) * 100);
          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '3px',
                  backgroundColor: seg.color || '#0D47A1',
                  flexShrink: 0,
                }}
              />
              <span style={{ color: '#475569', fontWeight: 500 }}>{seg.label}</span>
              <strong style={{ color: '#0F172A', marginLeft: 'auto', paddingLeft: '8px' }}>
                {seg.value} ({percent}%)
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}
