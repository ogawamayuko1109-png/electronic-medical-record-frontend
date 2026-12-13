export type InputType = 'number' | 'text' | 'select';

export type ObservationCategory = string;

export interface MasterObservationItem {
  id: string;
  group: string;
  category: ObservationCategory;
  subCategory?: string;
  name: string;
  unit?: string;
  inputType?: InputType;
  options?: string[];
  isFixed?: boolean;
}

export type ObservationItem = MasterObservationItem;

export const MASTER_GROUPS: string[] = [
  '呼吸管理',
  'IN-OUT',
  '食事',
  '看護処置',
  '清潔ケア',
  '褥瘡',
  '介入項目',
];

// 表示順の基準（必要ならこの順番でソート）
export const DISPLAY_GROUP_ORDER: string[] = [
  'バイタル',
  '体重',
  '呼吸管理',
  'IN-OUT',
  '食事',
  '排泄',
  '看護処置',
  '清潔ケア',
  '褥瘡',
  '介入項目',
  '検査',
  'サイン',
];

export const OBSERVATION_MASTER_ITEMS: MasterObservationItem[] = [
  // 呼吸管理
  { id: 'resp_1', group: '呼吸管理', category: '酸素吸入', subCategory: '酸素吸入(低流量)', name: '鼻カニューレ', unit: 'L/分', inputType: 'number' },
  { id: 'resp_2', group: '呼吸管理', category: '酸素吸入', subCategory: '酸素吸入(低流量)', name: 'マスク', inputType: 'number' },
  { id: 'resp_3', group: '呼吸管理', category: '酸素吸入', subCategory: '酸素吸入(低流量)', name: 'リザーバーマスク', inputType: 'number' },
  { id: 'resp_4', group: '呼吸管理', category: '酸素吸入', subCategory: '酸素吸入(高流量)', name: 'ベンチュリーマスク', unit: 'L/分', inputType: 'number' },
  { id: 'resp_5', group: '呼吸管理', category: '酸素吸入', subCategory: '酸素吸入(高流量)', name: 'ネーザルハイフロー', inputType: 'number' },
  { id: 'resp_6', group: '呼吸管理', category: '吸引', subCategory: '吸引', name: '吸引', inputType: 'select', options: ['口腔', '鼻腔'] },

  // IN-OUT
  { id: 'io_in_1', group: 'IN-OUT', category: 'IN', subCategory: '輸液', name: '末梢ライン', unit: 'ml', inputType: 'number' },
  { id: 'io_in_2', group: 'IN-OUT', category: 'IN', subCategory: '輸液', name: 'CVポート', unit: 'ml', inputType: 'number' },
  { id: 'io_in_3', group: 'IN-OUT', category: 'IN', subCategory: '輸液', name: 'CVライン', unit: 'ml', inputType: 'number' },
  { id: 'io_in_4', group: 'IN-OUT', category: 'IN', subCategory: '飲水', name: '飲水', unit: 'ml', inputType: 'number' },
  { id: 'io_in_5', group: 'IN-OUT', category: 'IN', subCategory: '経管', name: '経鼻', unit: 'ml', inputType: 'number' },
  { id: 'io_in_6', group: 'IN-OUT', category: 'IN', subCategory: '経管', name: '胃瘻', unit: 'ml', inputType: 'number' },
  { id: 'io_in_7', group: 'IN-OUT', category: 'IN', subCategory: '輸血', name: 'RBC', unit: 'ml', inputType: 'number' },
  { id: 'io_in_8', group: 'IN-OUT', category: 'IN', subCategory: '輸血', name: 'PC', unit: 'ml', inputType: 'number' },
  { id: 'io_in_9', group: 'IN-OUT', category: 'IN', subCategory: '輸血', name: '血液製剤', unit: 'ml', inputType: 'number' },

  { id: 'io_out_1', group: 'IN-OUT', category: 'OUT', subCategory: '尿量', name: '尿量', unit: 'ml', inputType: 'number' },
  { id: 'io_out_2', group: 'IN-OUT', category: 'OUT', subCategory: 'ドレナージ', name: '胸水', unit: 'ml', inputType: 'number' },
  { id: 'io_out_3', group: 'IN-OUT', category: 'OUT', subCategory: 'ドレナージ', name: '腹水', unit: 'ml', inputType: 'number' },
  { id: 'io_out_4', group: 'IN-OUT', category: 'OUT', subCategory: 'ドレナージ', name: '胆汁', unit: 'ml', inputType: 'number' },
  { id: 'io_out_5', group: 'IN-OUT', category: 'OUT', subCategory: 'ドレナージ', name: 'J-VAC', unit: 'ml', inputType: 'number' },

  // 食事
  { id: 'meal_1', group: '食事', category: '食事', subCategory: '食事', name: '摂取量(主)', inputType: 'number' },
  { id: 'meal_2', group: '食事', category: '食事', subCategory: '食事', name: '摂取量(副)', inputType: 'number' },
  { id: 'meal_3', group: '食事', category: '食事', subCategory: '食事', name: '摂取量(全)', inputType: 'number' },
  { id: 'meal_4', group: '食事', category: '食事', subCategory: '食事', name: '持ち込み食', inputType: 'text' },

  // 看護処置
  { id: 'proc_1', group: '看護処置', category: '輸液ライン', subCategory: '輸液ライン', name: '末梢留置ライン', inputType: 'select', options: ['挿入', '抜去', 'ロック'] },
  { id: 'proc_2', group: '看護処置', category: '輸液ライン', subCategory: '輸液ライン', name: 'CVポート', inputType: 'select', options: ['挿入', '抜去', 'ロック'] },
  { id: 'proc_3', group: '看護処置', category: '輸液ライン', subCategory: '輸液ライン', name: 'CVライン', inputType: 'select', options: ['挿入', '抜去', 'ロック'] },
  { id: 'proc_4', group: '看護処置', category: '輸液ライン', subCategory: '輸液ライン', name: 'PICC', inputType: 'select', options: ['挿入', '抜去', 'ロック'] },
  { id: 'proc_5', group: '看護処置', category: '膀胱留置カテーテル', subCategory: '膀胱留置カテーテル', name: '膀胱留置カテーテル', inputType: 'select', options: ['挿入', '抜去'] },

  // 清潔ケア
  { id: 'clean_1', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: '洗面', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'clean_2', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: 'マウスケア', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'clean_3', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: 'シャワー浴', inputType: 'select', options: ['全介助', '部分介助', '自立'] },
  { id: 'clean_4', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: '入浴', inputType: 'select', options: ['全介助', '部分介助', '自立'] },
  { id: 'clean_5', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: '清拭', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'clean_6', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: '陰部洗浄', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'clean_7', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: '洗髪', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'clean_8', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: '足浴', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'clean_9', group: '清潔ケア', category: '清潔ケア', subCategory: '清潔ケア', name: '手浴', inputType: 'select', options: ['実施', '未実施'] },

  // 褥瘡 
  { id: 'pu_1', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡ケア', name: '体位変換', inputType: 'select', options: ['仰臥位', '右側臥位', '左側臥位', '端坐位', 'ギャッジアップ', 'その他'] },
  { id: 'pu_2', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡ケア', name: '好発部位の皮膚症状', inputType: 'select', options: ['-', '発赤', '欠損'] },
  { id: 'pu_3', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡ケア', name: '軟膏処置', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'pu_4', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡処置', name: '部位', inputType: 'text' },
  { id: 'pu_5', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡処置', name: 'サイズ', inputType: 'number' },
  { id: 'pu_6', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡処置', name: '深さ', inputType: 'select', options: ['d1', 'd2', 'D3', 'D4', 'D5'] },
  { id: 'pu_7', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡処置', name: '出血', inputType: 'select', options: ['+', '-'] },
  { id: 'pu_8', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡処置', name: '滲出液', inputType: 'select', options: ['+', '-'] },
  { id: 'pu_9', group: '褥瘡', category: '褥瘡', subCategory: '褥瘡処置', name: '写真取り込み', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'pu_10', group: '褥瘡', category: 'スキンテア', subCategory: 'スキンテア処置', name: '部位', inputType: 'text' },
  { id: 'pu_11', group: '褥瘡', category: 'スキンテア', subCategory: 'スキンテア処置', name: 'サイズ', inputType: 'number' },
  { id: 'pu_12', group: '褥瘡', category: 'スキンテア', subCategory: 'スキンテア処置', name: '皮弁の状態', inputType: 'select', options: ['I', 'Ⅱa', 'Ⅱb', 'Ⅲ'] },
  { id: 'pu_13', group: '褥瘡', category: 'スキンテア', subCategory: 'スキンテア処置', name: '出血', inputType: 'select', options: ['+', '-'] },
  { id: 'pu_14', group: '褥瘡', category: 'スキンテア', subCategory: 'スキンテア処置', name: '滲出液', inputType: 'select', options: ['+', '-'] },
  { id: 'pu_15', group: '褥瘡', category: 'スキンテア', subCategory: 'スキンテア処置', name: '写真取り込み', inputType: 'select', options: ['実施', '未実施'] },

  // 介入項目：与薬管理
  { id: 'int_1', group: '介入項目', category: '与薬管理', name: '内服確認', inputType: 'select', options: ['セット', '服用', '殻確認'] },
  { id: 'int_2', group: '介入項目', category: '与薬管理', name: '吸入薬', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'int_3', group: '介入項目', category: '与薬管理', name: '点眼', inputType: 'select', options: ['実施', '未実施'] },

  // 介入項目：術後観察
  { id: 'int_post_ga_1', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '心電図波形', inputType: 'select', options: ['NSR', 'Af', 'AF', 'VF', 'VT'] },
  { id: 'int_post_ga_2', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '期外収縮', inputType: 'select', options: ['-', 'VPC', 'APC'] },
  { id: 'int_post_ga_3', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: 'GCS(E)', inputType: 'select', options: ['4', '3', '2', '1'] },
  { id: 'int_post_ga_4', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: 'GCS(V)', inputType: 'select', options: ['5', '4', '3', '2', '1'] },
  { id: 'int_post_ga_5', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: 'GCS(M)', inputType: 'select', options: ['6', '5', '4', '3', '2', '1'] },
  { id: 'int_post_ga_6', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '呼吸音', inputType: 'select', options: ['良好', '弱い', 'R>L', 'R<L'] },
  { id: 'int_post_ga_7', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '副雑音', inputType: 'select', options: ['-', '鼾音', '笛声音', '水泡音', '捻髪音'] },
  { id: 'int_post_ga_8', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '副雑音部位', inputType: 'select', options: ['右上', '右下', '左上', '左下', '両肺野'] },
  { id: 'int_post_ga_9', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '嘔気', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_ga_10', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '嘔吐', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_ga_11', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '腸蠕動音', inputType: 'select', options: ['良好', '微弱', '聴取不能', '亢進'] },
  { id: 'int_post_ga_12', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '排ガス', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_ga_13', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '弾性ストッキング装着', inputType: 'select', options: ['装着', '一時除去'] },
  { id: 'int_post_ga_14', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: 'ホーマンズ徴候', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_ga_15', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '点滴刺入部異常', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_ga_16', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '尿路カテーテル異常', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_ga_17', group: '介入項目', category: '術後観察', subCategory: '全身麻酔', name: '初回歩行時の症状', inputType: 'select', options: ['-', '呼吸困難', 'ふらつき'] },

  { id: 'int_post_sp_1', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '心電図波形', inputType: 'select', options: ['NSR', 'Af', 'AF', 'VF', 'VT'] },
  { id: 'int_post_sp_2', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '期外収縮', inputType: 'select', options: ['-', 'VPC', 'APC'] },
  { id: 'int_post_sp_3', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '悪心', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_sp_4', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '嘔吐', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_sp_5', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '腸蠕動音', inputType: 'select', options: ['良好', '微弱', '聴取不能', '亢進'] },
  { id: 'int_post_sp_6', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '排ガス', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_sp_7', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '弾性ストッキング装着', inputType: 'select', options: ['装着', '一時除去'] },
  { id: 'int_post_sp_8', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: 'ホーマンズ徴候', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_sp_9', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '下肢のしびれ', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_sp_10', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '下肢の自動運動', inputType: 'select', options: ['可', '不可'] },
  { id: 'int_post_sp_11', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '点滴刺入部異常', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_sp_12', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '尿路カテーテル異常', inputType: 'select', options: ['+', '-'] },
  { id: 'int_post_sp_13', group: '介入項目', category: '術後観察', subCategory: '脊椎麻酔', name: '初回歩行時の症状', inputType: 'select', options: ['-', '呼吸困難', 'ふらつき'] },

  { id: 'int_post_pn_1', group: '介入項目', category: '術後観察', subCategory: '疼痛', name: 'ペインスコア', inputType: 'select', options: ['1', '2', '3', '4', '5'] },
  { id: 'int_post_pn_2', group: '介入項目', category: '術後観察', subCategory: '疼痛', name: '疼痛部位', inputType: 'text' },
  { id: 'int_post_pn_3', group: '介入項目', category: '術後観察', subCategory: '疼痛', name: '疼痛管理', inputType: 'select', options: ['ポジショニング', '冷罨法', '温罨法', '与薬'] },

  // 介入項目：転倒予防
  { id: 'int_fall_1', group: '介入項目', category: '転倒予防', name: '移動方法', inputType: 'select', options: ['ベッド', '車椅子', '杖', '独歩'] },
  { id: 'int_fall_2', group: '介入項目', category: '転倒予防', name: '移動状況', inputType: 'select', options: ['全介助', '部分', '要観察', '自立'] },

  // 介入項目：化学療法
  { id: 'int_chemo_1', group: '介入項目', category: '化学療法', name: 'インフュージョンリアクション', inputType: 'select', options: ['+', '-'] },
  { id: 'int_chemo_2', group: '介入項目', category: '化学療法', name: '心電図波形', inputType: 'select', options: ['NSR', 'Af', 'AF', 'VF', 'VT'] },
  { id: 'int_chemo_3', group: '介入項目', category: '化学療法', name: '期外収縮', inputType: 'select', options: ['-', 'VPC', 'APC'] },
  { id: 'int_chemo_4', group: '介入項目', category: '化学療法', name: '悪心', inputType: 'select', options: ['+', '-'] },
  { id: 'int_chemo_5', group: '介入項目', category: '化学療法', name: '嘔吐', inputType: 'select', options: ['+', '-'] },
  { id: 'int_chemo_6', group: '介入項目', category: '化学療法', name: '貧血症状', inputType: 'select', options: ['+', '-'] },
  { id: 'int_chemo_7', group: '介入項目', category: '化学療法', name: '出血傾向', inputType: 'select', options: ['-', '皮下出血斑'] },
  { id: 'int_chemo_8', group: '介入項目', category: '化学療法', name: '点滴刺入部異常', inputType: 'select', options: ['+', '-'] },

  // 介入項目：循環器
  { id: 'int_circ_1', group: '介入項目', category: '循環器', subCategory: '基本症状', name: '心電図波形', inputType: 'select', options: ['NSR', 'Af', 'AF', 'VF', 'VT'] },
  { id: 'int_circ_2', group: '介入項目', category: '循環器', subCategory: '基本症状', name: '期外収縮', inputType: 'select', options: ['-', 'VPC', 'APC'] },
  { id: 'int_circ_3', group: '介入項目', category: '循環器', subCategory: '基本症状', name: '胸痛', inputType: 'select', options: ['+', '-'] },
  { id: 'int_circ_4', group: '介入項目', category: '循環器', subCategory: '基本症状', name: '動悸', inputType: 'select', options: ['+', '-'] },
  { id: 'int_circ_5', group: '介入項目', category: '循環器', subCategory: '心不全', name: '喘鳴', inputType: 'select', options: ['+', '-'] },
  { id: 'int_circ_6', group: '介入項目', category: '循環器', subCategory: '心不全', name: '呼吸音', inputType: 'select', options: ['良好', '弱い', 'R>L', 'R<L'] },
  { id: 'int_circ_7', group: '介入項目', category: '循環器', subCategory: '心不全', name: '副雑音', inputType: 'select', options: ['-', '鼾音', '笛声音', '水泡音', '捻髪音'] },
  { id: 'int_circ_8', group: '介入項目', category: '循環器', subCategory: '心不全', name: '副雑音部位', inputType: 'select', options: ['-','右上', '右下', '左上', '左下', '両肺野'] },
  { id: 'int_circ_9', group: '介入項目', category: '循環器', subCategory: '心不全', name: '咳嗽', inputType: 'select', options: ['湿性', '乾性'] },
  { id: 'int_circ_10', group: '介入項目', category: '循環器', subCategory: '心不全', name: '喀痰', inputType: 'select', options: ['-', '少量', '中等', '多量'] },
  { id: 'int_circ_11', group: '介入項目', category: '循環器', subCategory: '心不全', name: '喀痰色調', inputType: 'select', options: ['透明', '白', '黄', '血性'] },
  { id: 'int_circ_12', group: '介入項目', category: '循環器', subCategory: '心不全', name: '喀痰性状', inputType: 'select', options: ['漿液性', '粘性'] },
  { id: 'int_circ_13', group: '介入項目', category: '循環器', subCategory: '心不全', name: '浮腫', inputType: 'select', options: ['-', '軽度', '著明'] },
  { id: 'int_circ_14', group: '介入項目', category: '循環器', subCategory: '虚血性心疾患', name: '放散痛', inputType: 'select', options: ['+', '-'] },

  // 介入項目：呼吸器
  { id: 'int_pulm_1', group: '介入項目', category: '呼吸器', subCategory: '基本症状', name: '呼吸困難感', inputType: 'select', options: ['+', '-'] },
  { id: 'int_pulm_2', group: '介入項目', category: '呼吸器', subCategory: '基本症状', name: '呼吸音', inputType: 'select', options: ['良好', '弱い', 'R>L', 'R<L'] },
  { id: 'int_pulm_3', group: '介入項目', category: '呼吸器', subCategory: '基本症状', name: '副雑音', inputType: 'select', options: ['-', '鼾音', '笛声音', '水泡音', '捻髪音'] },
  { id: 'int_pulm_4', group: '介入項目', category: '呼吸器', subCategory: '基本症状', name: '副雑音部位', inputType: 'select', options: ['右上', '右下', '左上', '左下', '両肺野'] },
  { id: 'int_pulm_5', group: '介入項目', category: '呼吸器', subCategory: '基本症状', name: '咳嗽', inputType: 'select', options: ['湿性', '乾性'] },
  { id: 'int_pulm_6', group: '介入項目', category: '呼吸器', subCategory: '基本症状', name: '喀痰', inputType: 'select', options: ['-', '少量', '中等', '多量'] },
  { id: 'int_pulm_7', group: '介入項目', category: '呼吸器', subCategory: '基本症状', name: '喀痰色調', inputType: 'select', options: ['透明', '白', '黄', '血性'] },
  { id: 'int_pulm_8', group: '介入項目', category: '呼吸器', subCategory: '基本症状', name: '喀痰性状', inputType: 'select', options: ['漿液性', '粘性'] },
  { id: 'int_pulm_9', group: '介入項目', category: '呼吸器', subCategory: '肺炎', name: 'むせ', inputType: 'select', options: ['+', '-'] },
  { id: 'int_pulm_10', group: '介入項目', category: '呼吸器', subCategory: '間質性肺炎,肺線維症', name: 'ステロイド有害事象', inputType: 'select', options: ['+', '-'] },

  // 介入項目：消化器
  { id: 'int_gi_1', group: '介入項目', category: '消化器', subCategory: '基本症状', name: '悪心', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_2', group: '介入項目', category: '消化器', subCategory: '基本症状', name: '嘔吐', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_3', group: '介入項目', category: '消化器', subCategory: '基本症状', name: '腸蠕動音', inputType: 'select', options: ['良好', '微弱', '聴取不能', '亢進'] },
  { id: 'int_gi_4', group: '介入項目', category: '消化器', subCategory: '基本症状', name: '排ガス', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_5', group: '介入項目', category: '消化器', subCategory: '基本症状', name: '腹部膨満感', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_6', group: '介入項目', category: '消化器', subCategory: '食道・胃疾患', name: '嚥下困難感', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_7', group: '介入項目', category: '消化器', subCategory: '食道・胃疾患', name: '呼吸困難感', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_8', group: '介入項目', category: '消化器', subCategory: '食道・胃疾患', name: '胸やけ', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_9', group: '介入項目', category: '消化器', subCategory: '食道・胃疾患', name: '吐血', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_10', group: '介入項目', category: '消化器', subCategory: '食道・胃疾患', name: '下血', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_11', group: '介入項目', category: '消化器', subCategory: '食道・胃疾患', name: 'むせ', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_12', group: '介入項目', category: '消化器', subCategory: '肝疾患', name: '黄疸', inputType: 'select', options: ['-', '眼球', '皮膚'] },
  { id: 'int_gi_13', group: '介入項目', category: '消化器', subCategory: '肝疾患', name: '掻痒感', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_14', group: '介入項目', category: '消化器', subCategory: '肝疾患', name: '浮腫', inputType: 'select', options: ['-', '軽度', '著明'] },
  { id: 'int_gi_15', group: '介入項目', category: '消化器', subCategory: '肝疾患', name: '貧血症状', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_16', group: '介入項目', category: '消化器', subCategory: '肝疾患', name: '出血傾向', inputType: 'select', options: ['-', '皮下出血斑'] },
  { id: 'int_gi_17', group: '介入項目', category: '消化器', subCategory: '肝疾患', name: '羽ばたき振戦', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_18', group: '介入項目', category: '消化器', subCategory: '胆道・膵疾患', name: '排液性状', inputType: 'text' },
  { id: 'int_gi_19', group: '介入項目', category: '消化器', subCategory: '胆道・膵疾患', name: '色調', inputType: 'text' },
  { id: 'int_gi_20', group: '介入項目', category: '消化器', subCategory: '下部消化管', name: '下血', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gi_21', group: '介入項目', category: '消化器', subCategory: '下部消化管', name: '排便性状', inputType: 'select', options: ['普通便', '軟便', '泥状便', '水様便'] },

  // 介入項目：泌尿器
  { id: 'int_uro_1', group: '介入項目', category: '泌尿器', subCategory: '基本症状', name: '尿閉', inputType: 'select', options: ['+', '-'] },
  { id: 'int_uro_2', group: '介入項目', category: '泌尿器', subCategory: '基本症状', name: '膀胱刺激症状', inputType: 'select', options: ['+', '-'] },
  { id: 'int_uro_3', group: '介入項目', category: '泌尿器', subCategory: '基本症状', name: '血尿', inputType: 'select', options: ['0', '1', '2', '3', '4', '5'] },
  { id: 'int_uro_4', group: '介入項目', category: '泌尿器', subCategory: '基本症状', name: '還流', inputType: 'select', options: ['開始', '還流中', '中断', '終了'] },
  { id: 'int_uro_5', group: '介入項目', category: '泌尿器', subCategory: '出血性疾患術後', name: '尿道留置カテーテル異常', inputType: 'select', options: ['+', '-'] },

  // 介入項目：緩和ケア・血液腫瘍
  { id: 'int_pal_1', group: '介入項目', category: '緩和ケア・血液腫瘍', subCategory: '緩和ケア', name: '麻薬の有害事象', inputType: 'select', options: ['+', '-'] },
  { id: 'int_pal_2', group: '介入項目', category: '緩和ケア・血液腫瘍', subCategory: '緩和ケア', name: '食欲不振', inputType: 'select', options: ['+', '-'] },
  { id: 'int_pal_3', group: '介入項目', category: '緩和ケア・血液腫瘍', subCategory: '緩和ケア', name: '倦怠感', inputType: 'select', options: ['+', '-'] },
  { id: 'int_pal_4', group: '介入項目', category: '緩和ケア・血液腫瘍', subCategory: '血液腫瘍', name: '感染予防行動', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'int_pal_5', group: '介入項目', category: '緩和ケア・血液腫瘍', subCategory: '血液腫瘍', name: 'リンパ節腫脹', inputType: 'select', options: ['+', '-'] },
  { id: 'int_pal_6', group: '介入項目', category: '緩和ケア・血液腫瘍', subCategory: '血液腫瘍', name: '呼吸困難感', inputType: 'select', options: ['+', '-'] },

  // 介入項目：リハビリテーション科・神経内科
  { id: 'int_neuro_1', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: '脳梗塞後', name: '失語:変化の有無', inputType: 'select', options: ['+', '-'] },
  { id: 'int_neuro_2', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: '脳梗塞後', name: '構音障害:変化の有無', inputType: 'select', options: ['+', '-'] },
  { id: 'int_neuro_3', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: '脳梗塞後', name: '装具装着', inputType: 'select', options: ['全介助', '部分介助', '自立'] },
  { id: 'int_neuro_4', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: '脳梗塞後', name: '装具による皮膚障害', inputType: 'select', options: ['+', '-'] },
  { id: 'int_neuro_5', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: 'パーキンソン病', name: 'むせ', inputType: 'select', options: ['+', '-'] },
  { id: 'int_neuro_6', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: 'パーキンソン病', name: '動作緩慢', inputType: 'select', options: ['+', '-'] },
  { id: 'int_neuro_7', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: 'パーキンソン病', name: '自律神経症状', inputType: 'select', options: ['-', '起立性低血圧', '他'] },
  { id: 'int_neuro_8', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: 'パーキンソン病', name: '腸蠕動音', inputType: 'select', options: ['良好', '微弱', '聴取不能', '亢進'] },
  { id: 'int_neuro_9', group: '介入項目', category: 'リハビリテーション科・神経内科', subCategory: 'パーキンソン病', name: '排ガス', inputType: 'select', options: ['+', '-'] },

  // 介入項目：膠原病内科
  { id: 'int_coll_1', group: '介入項目', category: '膠原病内科', name: 'ステロイド有害事象', inputType: 'select', options: ['+', '-'] },
  { id: 'int_coll_2', group: '介入項目', category: '膠原病内科', name: '関節痛', inputType: 'select', options: ['+', '-'] },
  { id: 'int_coll_3', group: '介入項目', category: '膠原病内科', name: '関節腫脹', inputType: 'select', options: ['+', '-'] },
  { id: 'int_coll_4', group: '介入項目', category: '膠原病内科', name: '皮膚症状', inputType: 'select', options: ['+', '-'] },
  { id: 'int_coll_5', group: '介入項目', category: '膠原病内科', name: 'レイノー現象', inputType: 'select', options: ['+', '-'] },

  // 介入項目：整形外科
  { id: 'int_ortho_1', group: '介入項目', category: '整形外科', name: '創部状態', inputType: 'select', options: ['良好', '異常'] },
  { id: 'int_ortho_2', group: '介入項目', category: '整形外科', name: '患肢荷重状況', inputType: 'select', options: ['FFWB', 'PWB', 'FWB'] },
  { id: 'int_ortho_3', group: '介入項目', category: '整形外科', name: 'ガーゼ汚染', inputType: 'select', options: ['+', '-'] },
  { id: 'int_ortho_4', group: '介入項目', category: '整形外科', name: '知覚異常', inputType: 'select', options: ['-', 'しびれ', '知覚鈍麻'] },
  { id: 'int_ortho_5', group: '介入項目', category: '整形外科', name: '弾性ストッキング装着', inputType: 'select', options: ['装着', '一時除去'] },
  { id: 'int_ortho_6', group: '介入項目', category: '整形外科', name: 'ホーマンズ徴候', inputType: 'select', options: ['+', '-'] },

  // 介入項目：婦人科
  { id: 'int_gyn_1', group: '介入項目', category: '婦人科', name: '貧血症状', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gyn_2', group: '介入項目', category: '婦人科', name: '排尿障害', inputType: 'select', options: ['+', '-'] },
  { id: 'int_gyn_3', group: '介入項目', category: '婦人科', name: '残尿感', inputType: 'select', options: ['+', '-'] },

  // 介入項目：認知
  { id: 'int_cog_1', group: '介入項目', category: '認知', subCategory: '認知', name: '高齢者の日常生活自立度', inputType: 'select', options: ['0', '1', '2a', '2b', '3'] },
  { id: 'int_cog_2', group: '介入項目', category: '認知', subCategory: '認知', name: '見当識障害', inputType: 'select', options: ['+', '-'] },
  { id: 'int_cog_3', group: '介入項目', category: '認知', subCategory: '認知', name: 'GCS(E)', inputType: 'select', options: ['4', '3', '2', '1'] },
  { id: 'int_cog_4', group: '介入項目', category: '認知', subCategory: '認知', name: 'GCS(V)', inputType: 'select', options: ['5', '4', '3', '2', '1'] },
  { id: 'int_cog_5', group: '介入項目', category: '認知', subCategory: '認知', name: 'GCS(M)', inputType: 'select', options: ['6', '5', '4', '3', '2', '1'] },
  { id: 'int_cog_6', group: '介入項目', category: '認知', subCategory: '認知', name: '環境調整', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'int_cog_7', group: '介入項目', category: '認知', subCategory: '認知', name: '1日の予定説明', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'int_cog_8', group: '介入項目', category: '認知', subCategory: '認知', name: 'ナースコールの有無', inputType: 'select', options: ['+', '-'] },
  { id: 'int_cog_9', group: '介入項目', category: '認知', subCategory: '認知', name: 'ナースコール指導', inputType: 'select', options: ['実施', '未実施'] },
  { id: 'int_cog_10', group: '介入項目', category: '認知', subCategory: 'せん妄', name: 'せん妄症状', inputType: 'select', options: ['+', '-'] },
  { id: 'int_cog_11', group: '介入項目', category: '認知', subCategory: 'せん妄', name: 'せん妄管理', inputType: 'text' },
  { id: 'int_cog_12', group: '介入項目', category: '認知', subCategory: '睡眠', name: '睡眠状況', inputType: 'select', options: ['良眠', '中途覚醒'] },
  { id: 'int_cog_13', group: '介入項目', category: '認知', subCategory: '睡眠', name: '睡眠ケア', inputType: 'text' },
];

export const MASTER_ITEMS = OBSERVATION_MASTER_ITEMS;