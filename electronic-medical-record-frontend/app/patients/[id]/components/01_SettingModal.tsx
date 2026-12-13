'use client';

import React, { useState, useEffect } from 'react';
import {
  ObservationItem,
  MASTER_GROUPS,
  MASTER_ITEMS,
} from './01_SettingObservationMaster';

export type { ObservationItem };

interface SettingModalProps {
  onClose: () => void;
  currentActiveItems: ObservationItem[];
  onSave: (newItems: ObservationItem[]) => void;
}

export default function SettingModal({
  onClose,
  currentActiveItems,
  onSave,
}: SettingModalProps) {
  const [selectedGroup, setSelectedGroup] = useState<string>(MASTER_GROUPS[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('');
  const [selectedMasterItems, setSelectedMasterItems] = useState<ObservationItem[]>([]);
  const [modalRightItems, setModalRightItems] = useState<ObservationItem[]>([
    ...currentActiveItems,
  ]);

  const addItemsToRight = (itemsToAdd: ObservationItem[]) => {
    if (!itemsToAdd.length) return;
    setModalRightItems((prev) => [...prev, ...itemsToAdd]);
  };

  const handleAddToRight = () => {
    addItemsToRight(selectedMasterItems);
  };

  // 小項目クリック（Ctrl/Cmd押下中はトグル、押してなければその1件だけ選択）
  const handleItemClick = (
    e: React.MouseEvent<HTMLDivElement>,
    item: ObservationItem
  ) => {
    const isMultiKey = e.ctrlKey || e.metaKey;

    if (isMultiKey) {
      setSelectedMasterItems((prev) => {
        const exists = prev.some((selected) => selected.id === item.id);
        if (exists) {
          return prev.filter((selected) => selected.id !== item.id);
        }
        return [...prev, item];
      });
    } else {
      setSelectedMasterItems([item]);
    }
  };

  // 小項目ダブルクリック（その1項目だけを選択して、そのまま右側に追加）
  const handleItemDoubleClick = (item: ObservationItem) => {
    setSelectedMasterItems([item]);
    addItemsToRight([item]);
  };

  const handleRemoveFromRight = (targetIndex: number) => {
    setModalRightItems(
      modalRightItems.filter((item, idx) => idx !== targetIndex || item.isFixed)
    );
  };

  const handleMoveItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= modalRightItems.length) return;

    const next = [...modalRightItems];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setModalRightItems(next);
  };

  const groupItems = MASTER_ITEMS.filter((i) => i.group === selectedGroup);
  const categories = Array.from(new Set(groupItems.map((i) => i.category)));
  const categoryItems = groupItems.filter((i) => i.category === selectedCategory);
  const subCategories = Array.from(
    new Set(categoryItems.map((i) => i.subCategory || '共通'))
  );
  const finalItems = categoryItems.filter(
    (i) => (i.subCategory || '共通') === selectedSubCategory
  );

  // 小項目一覧が変わったら初期状態で全選択にする
  useEffect(() => {
    setSelectedMasterItems(finalItems);
  }, [selectedGroup, selectedCategory, selectedSubCategory]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: '#fff',
          borderRadius: '8px',
          width: '900px',
          height: '620px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        }}
      >
        <h3
          style={{
            margin: '0 0 12px 0',
            borderBottom: '1px solid #eee',
            paddingBottom: '8px',
          }}
        >
          表示観察項目のセット編集
        </h3>

        <div style={{ display: 'flex', flex: 1, gap: '16px', overflow: 'hidden' }}>
          {/* 左側：選択エリア */}
          <div
            style={{
              flex: 1.2,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div
              style={{
                height: '130px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                overflowY: 'auto',
                padding: '8px',
                backgroundColor: '#fafafa',
              }}
            >
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 'bold',
                  color: '#666',
                  marginBottom: '4px',
                }}
              >
                大分類グループ
              </div>
              {MASTER_GROUPS.map((grp) => (
                <div
                  key={grp}
                  onClick={() => {
                    setSelectedGroup(grp);
                    setSelectedCategory('');
                    setSelectedSubCategory('');
                    setSelectedMasterItems([]);
                  }}
                  style={{
                    padding: '6px',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    marginBottom: '2px',
                    backgroundColor: selectedGroup === grp ? '#0070f3' : '#fff',
                    color: selectedGroup === grp ? '#fff' : '#333',
                    border: '1px solid #ddd',
                    fontSize: '0.85rem',
                  }}
                >
                  {grp}
                </div>
              ))}
            </div>

            <div
              style={{
                flex: 1,
                border: '1px solid #ccc',
                borderRadius: '4px',
                display: 'flex',
                overflow: 'hidden',
              }}
            >
              {/* 大・中リストの共通レンダリングループ */}
              {[
                {
                  title: '大項目',
                  items: categories,
                  selected: selectedCategory,
                  onSelect: (c: string) => {
                    setSelectedCategory(c);
                    setSelectedSubCategory('');
                    setSelectedMasterItems([]);
                  },
                },
                {
                  title: '中項目',
                  items: subCategories,
                  selected: selectedSubCategory,
                  onSelect: (s: string) => {
                    setSelectedSubCategory(s);
                    setSelectedMasterItems([]);
                  },
                },
              ].map((col, idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    borderRight: '1px solid #eee',
                    overflowY: 'auto',
                    padding: '6px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      color: '#888',
                      marginBottom: '4px',
                    }}
                  >
                    {col.title}
                  </div>
                  {col.items.map((item) => (
                    <div
                      key={item}
                      onClick={() => col.onSelect(item)}
                      style={{
                        padding: '6px',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        backgroundColor:
                          col.selected === item ? '#e6f0ff' : 'transparent',
                        fontWeight: col.selected === item ? 'bold' : 'normal',
                      }}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              ))}

              <div style={{ flex: 1, overflowY: 'auto', padding: '6px' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    color: '#888',
                    marginBottom: '4px',
                  }}
                >
                  小項目
                </div>
                {finalItems.map((item) => {
                  const isSelected = selectedMasterItems.some(
                    (i) => i.id === item.id
                  );
                  return (
                    <div
                      key={item.id}
                      onClick={(e) => handleItemClick(e, item)}
                      onDoubleClick={() => handleItemDoubleClick(item)}
                      style={{
                        padding: '6px',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? '#0070f3' : 'transparent',
                        color: isSelected ? '#fff' : '#333',
                      }}
                    >
                      {item.name} {item.unit && `(${item.unit})`}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 中央：追加ボタン */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button
              type="button"
              onClick={handleAddToRight}
              disabled={!selectedMasterItems.length}
              style={{
                fontSize: '1.2rem',
                padding: '8px 12px',
                backgroundColor: selectedMasterItems.length
                  ? '#0070f3'
                  : '#ccc',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: selectedMasterItems.length ? 'pointer' : 'not-allowed',
              }}
            >
              ➡️
            </button>
          </div>

          {/* 右側：選択済み一覧プレビュー */}
          <div
            style={{
              flex: 1,
              border: '1px solid #ccc',
              borderRadius: '4px',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#fafafa',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '8px',
                backgroundColor: '#f0f4f8',
                borderBottom: '1px solid #ccc',
                fontWeight: 'bold',
                fontSize: '0.85rem',
              }}
            >
              現在選択中の表示順一覧
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.85rem',
                }}
              >
                <tbody>
                  {modalRightItems.map((item, index) => (
                    <tr
                      key={`${item.id}-${index}`}
                      style={{
                        borderBottom: '1px solid #eee',
                        backgroundColor: item.isFixed ? '#f2f2f2' : '#fff',
                      }}
                    >
                      <td style={{ padding: '6px 8px', fontWeight: 'bold' }}>
                        {item.category}
                      </td>
                      <td style={{ padding: '6px 8px' }}>
                        {item.name} {item.unit && `(${item.unit})`}{' '}
                        {item.isFixed && (
                          <span style={{ fontSize: '0.7rem', color: '#999' }}>
                            [固定]
                          </span>
                        )}
                      </td>
                      <td
                        style={{
                          padding: '6px 8px',
                          textAlign: 'center',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleMoveItem(index, -1)}
                          disabled={index === 0}
                          style={{
                            marginRight: '4px',
                            cursor: index === 0 ? 'not-allowed' : 'pointer',
                          }}
                          title="上へ移動"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveItem(index, 1)}
                          disabled={index === modalRightItems.length - 1}
                          style={{
                            marginRight: '8px',
                            cursor:
                              index === modalRightItems.length - 1
                                ? 'not-allowed'
                                : 'pointer',
                          }}
                          title="下へ移動"
                        >
                          ↓
                        </button>
                        {!item.isFixed && (
                          <button
                            type="button"
                            onClick={() => handleRemoveFromRight(index)}
                            style={{
                              color: '#d9534f',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              fontWeight: 'bold',
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: '12px',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '6px 14px',
              backgroundColor: '#f0f0f0',
              border: '1px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(modalRightItems);
              onClose();
            }}
            style={{
              padding: '6px 14px',
              backgroundColor: '#0070f3',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}