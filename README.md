# Electronic Medical Record (Frontend)

特定患者のカルテ画面を中心に、観察セットの登録・編集やバイタル・観察記録の入力／表示を行うフロントエンドです。

## 使用技術
- Next.js (App Router) / React / TypeScript
- CSS

## 主な画面・機能
- 患者カルテ画面（`app/patients/[id]/page.tsx`）
- 観察セット設定モーダル（`01_SettingModal.tsx`）
- 一括入力・詳細モーダル・バイタルチャート表示（`components/`）
- バックエンドAPI連携（`app/patients/[id]/api/overview/`）

## 起動方法

```bash
npm install
npm run dev
```

## バックエンドリポジトリ
- Backend: [https://github.com/ogawamayuko1109-png/electronic-medical-record-backend](https://github.com/ogawamayuko1109-png/electronic-medical-record-backend)
