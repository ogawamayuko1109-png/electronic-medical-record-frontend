# Electronic Medical Record (Frontend)

病棟での記録・確認にかかる手間を減らすこと、多重業務の中で確認不足・把握不足による人的エラーを減らすことを目指した電子カルテのフロントエンドです。  
特定患者のカルテ画面を中心に、観察セットの登録・編集やバイタル・観察記録の入力・表示を行います。

## デモ・稼働確認
- Frontend（Overview）: https://electronic-medical-record-frontend.vercel.app/patients/12345678
  ※ 病床マップ／オーバービュー導線は調整中のため、サンプル患者IDの画面へ直接接続しています。
- Backend Health Check: https://electronic-medical-record-backend.onrender.com/api/patients/health
  ※ Render無料枠のため、初回アクセス時にスリープ復帰で30秒〜1分ほどかかる場合があります。

## 使用技術
- Next.js / React / TypeScript
- CSS
- Vercel（デプロイ）

## 主な画面・機能
- 患者カルテ画面（`app/patients/[id]/page.tsx`）
- 観察セット設定モーダル（`01_SettingModal.tsx`）
- 一括入力・詳細モーダル・バイタルチャート表示（`components/`）
- バックエンドAPI連携（`app/patients/[id]/api/overview/`）
- バイタルサインのドクターコールライン逸脱時のアラート表示（`app/patients/[id]/page.tsx`）

## 起動方法
1. フロントエンドのプロジェクトフォルダを開きます。
2. 依存関係をインストールし、開発サーバーを起動します。

```bash
npm install
npm run dev
```

## バックエンドリポジトリ
- Backend: [https://github.com/ogawamayuko1109-png/electronic-medical-record-backend](https://github.com/ogawamayuko1109-png/electronic-medical-record-backend)
