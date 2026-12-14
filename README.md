# Electronic Medical Record (Frontend)

病棟での記録・確認にかかる手間を減らすこと、多重業務の中で確認不足・把握不足による人的エラーを減らすことを目指した電子カルテのフロントエンドです。  
特定患者のカルテ画面を中心に、観察セットの登録・編集やバイタル・観察記録の入力・表示を行います。

## 使用技術
- Next.js / React / TypeScript
- CSS

## 主な画面・機能
- 患者カルテ画面（`app/patients/[id]/page.tsx`）
- 観察セット設定モーダル（`01_SettingModal.tsx`）
- 一括入力・詳細モーダル・バイタルチャート表示（`components/`）
- バックエンドAPI連携（`app/patients/[id]/api/overview/`）
- バイタルサインのドクターコールライン逸脱チェック機能を設計中

## 起動方法
1. フロントエンドのプロジェクトフォルダを開きます。
2. 依存関係をインストールし、開発サーバーを起動します。

```bash
npm install
npm run dev
```

3. ブラウザで http://localhost:3000 にアクセスします。
  ※バックエンドと連携して動かす場合は、別途バックエンド側（Spring Boot）も起動してください
  （接続先は .env.local の NEXT_PUBLIC_API_BASE_URL で指定しています）。

## バックエンドリポジトリ
- Backend: [https://github.com/ogawamayuko1109-png/electronic-medical-record-backend](https://github.com/ogawamayuko1109-png/electronic-medical-record-backend)
