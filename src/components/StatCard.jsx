import React from 'react';
import { ArrowUpRight, TrendingUp, Sparkles } from 'lucide-react';

export default function StatCard({ title, value, subtitle, icon: Icon, color, bgColor, trend }) {
  return (
    <div
      className="card"
      style={{
        padding: '24px 22px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        borderRadius: '18px',
        overflow: 'hidden',
        border: '1.5px solid #E2E8F0',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.04)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-5px)';
        e.currentTarget.style.boxShadow = `0 16px 30px -6px ${color}30, 0 4px 10px rgba(0,0,0,0.03)`;
        e.currentTarget.style.borderColor = `${color}60`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 14px rgba(15, 23, 42, 0.04)';
        e.currentTarget.style.borderColor = '#E2E8F0';
      }}
    >
      {/* Decorative top accent line with gradient */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: `linear-gradient(90deg, ${color} 0%, ${color}88 100%)`,
        }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#64748B', letterSpacing: '-0.01em' }}>{title}</span>
          <div
            style={{
              fontSize: '30px',
              fontWeight: 850,
              color: '#0F172A',
              marginTop: '6px',
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
            }}
          >
            {value}
          </div>
        </div>

        <div
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '14px',
            backgroundColor: bgColor,
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 6px 16px ${color}25`,
            flexShrink: 0,
            transition: 'transform 0.3s ease',
          }}
        >
          <Icon size={25} strokeWidth={2.3} />
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '18px',
          paddingTop: '14px',
          borderTop: '1px solid #F1F5F9',
          fontSize: '12px',
        }}
      >
        <span style={{ color: '#64748B', fontWeight: 500 }}>{subtitle}</span>
        {trend && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              color: '#059669',
              backgroundColor: '#ECFDF5',
              padding: '3px 8px',
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '11px',
              border: '1px solid #A7F3D0',
            }}
          >
            <TrendingUp size={12} strokeWidth={2.5} />
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
