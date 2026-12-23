'use client';

import React from 'react';

const NAV_ITEMS = ['オーバービュー', '看護データベース', '経過記録', '処方', '注射', '検体', '画像', '他科履歴'];

export default function PatientHeader() {
  return (
    <header style={{ borderBottom: '2px solid #ccc', backgroundColor: '#f9f9f9', width: '100%' }}>
      {/* 1段目：システム・タブ切り替え */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '6px 12px', borderBottom: '1px solid #ddd', fontSize: '0.9rem', backgroundColor: '#fff' }}>
        <button type="button" style={{ padding: '4px 10px', background: '#e0e0e0', border: '1px solid #bbb', borderRadius: '4px', cursor: 'pointer' }}>
          本番環境
        </button>
        <span style={{ color: '#ccc' }}>|</span>
        {NAV_ITEMS.map((item, idx) => (
          <span 
            key={item} 
            style={{ fontWeight: idx === 0 ? 'bold' : 'normal', color: idx === 0 ? '#0070f3' : '#333', cursor: 'pointer' }}
          >
            {item}
          </span>
        ))}
      </div>

      {/* 2段目：患者基本情報 */}
      <div style={{ padding: '10px 16px', display: 'flex', gap: '24px', fontSize: '0.9rem', color: '#555' }}>
        <span>患者ID: <strong>12345678</strong></span>
        <span>氏名: <strong>山田 太郎</strong> (ヤマダ タロウ)</span>
        <span>70歳 / 男性</span>
        <span>病棟: <strong>3病棟</strong></span>
        <span>疾患: <strong>膀胱炎</strong></span>
      </div>
    </header>
  );
}