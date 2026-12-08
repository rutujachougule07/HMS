import React from 'react';
import { TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react';

export default function AdminStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendType = 'up', // 'up' | 'down' | 'neutral'
  color = '#0D47A1',
  bgColor = '#EBF3FF',
  onClick,
}) {
  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '16px',
        padding: '22px 24px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseOver={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 10px 24px rgba(15, 23, 42, 0.08)';
          e.currentTarget.style.borderColor = '#CBD5E1';
        }
      }}
      onMouseOut={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 10px rgba(15, 23, 42, 0.03)';
          e.currentTarget.style.borderColor = '#E2E8F0';
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {title}
          </span>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#0F172A', marginTop: '6px', letterSpacing: '-0.5px' }}>
            {value}
          </div>
        </div>

        {Icon && (
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: bgColor,
              color: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={24} strokeWidth={2.2} />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #F1F5F9', fontSize: '12px' }}>
        {trend && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontWeight: 700,
              color: trendType === 'up' ? '#10B981' : trendType === 'down' ? '#EF4444' : '#64748B',
            }}
          >
            {trendType === 'up' ? <TrendingUp size={14} /> : trendType === 'down' ? <TrendingDown size={14} /> : null}
            <span>{trend}</span>
          </div>
        )}
        {subtitle && (
          <span style={{ color: '#94A3B8', fontWeight: 500, marginLeft: trend ? 'auto' : 0 }}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
