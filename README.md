# 見守り記録アプリ ― 家族の「元気だよ」を記録して残す

## アプリケーションの概要

離れて暮らす家族の様子（元気か、連絡があったか）を、日時つきで1か所に記録しておくためのWebアプリです。  
記録をあとから一覧で見返したり、対象者の名前で探したりできます。

**できること**

- ログイン／ログアウト
- 見守り記録の登録（対象者名・状態・メモ・記録日時）
  - 状態は「元気」「連絡なし」「体調不良」「その他」から選びます
- 見守り記録の一覧表示（記録日時の新しい順）
- 見守り記録の編集・削除
- 対象者名での検索（名前の一部でも探せます）

## 開発した背景や理由

離れて暮らす家族の安否確認をしていると、「いつ連絡があったか」「そのときどんな様子だったか」の記録が、手帳のメモやチャットの履歴などに散らばってしまいます。  
そのため、あとから「最後に元気だと聞いたのはいつだったか」を見返そうとしても、探すのに手間がかかります。  
この課題を解決するために、見守りの記録を1か所にまとめて残せるアプリを作りました。

### 工夫した点

- **CSRF 対策を有効にしました。**  
  Spring Security の CSRF 対策を無効にせず、React から POST などのリクエストを送るたびに、Cookie から読んだトークンをヘッダーにつけて送るようにしました。
- **パスワードを `.env` に分けました。**  
  DB のパスワードや初期会員のパスワードはコードに書かず、Git に上げない `.env` から読み込むようにしました。初期会員のパスワードは BCrypt でハッシュ化して保存しています。
- **他人の記録を見られないようにしました。**  
  一覧・表示・編集・削除・検索のすべてで、ログイン中の会員の記録だけを対象にしています。URL の ID を書き換えても、他人の記録は「見つからない」扱いになります。
- **対象者名で検索できるようにしました。**  
  記録が増えても、見守る相手ごとに記録を探せます。

### 苦労した点

- **日時の形式をフロントエンドとバックエンドで合わせるところ。**  
  画面の日時入力欄（`datetime-local`）は `2026-12-14T09:00` のような秒なしの形で値を扱いますが、バックエンドからは `2026-12-14T09:00:00` のような秒つきの形で返ってきます。  
  そのため、入力欄に入れるときは秒を取り除き、サーバーに送るときは秒を付け足す小さな関数を用意して、形をそろえました。一覧で表示するときは `2026/12/14 09:00` のように読みやすい形に直しています。

## アプリケーションのデモ画像

※ スクリーンショットはまだ用意していません。あとで `docs/images/` に追加する予定です（現時点では下のリンク先に画像はありません）。

### ログイン画面

`.env` で決めた ID とパスワードを入力してログインする画面です。

![ログイン画面（画像は準備中）](docs/images/login.png)

### 記録一覧画面

自分の見守り記録を、記録日時の新しい順に表示します。対象者名での検索もここで行います。

![記録一覧画面（画像は準備中）](docs/images/record-list.png)

### 記録登録画面

対象者名・状態・メモ・記録日時を入力して、新しい記録を登録する画面です。

![記録登録画面（画像は準備中）](docs/images/record-new.png)

### 記録編集画面

登録済みの記録の内容を書き直す画面です。

![記録編集画面（画像は準備中）](docs/images/record-edit.png)

## 主な使用技術

| 分類 | 使用技術 |
| --- | --- |
| フロントエンド | React、React Router、Vite |
| バックエンド | Spring Boot（Java）、Spring Security、Spring Data JPA |
| データベース | MySQL、Docker |

## ER図

1人の会員（member）が、たくさんの見守り記録（watch_record）を持ちます（1対多）。  
watch_record の `member_id` で、どの会員の記録かを表します。

```mermaid
erDiagram
    member ||--o{ watch_record : "記録する"

    member {
        bigint id PK
        varchar login_id "ログインID"
        varchar password "パスワード（ハッシュ化）"
        varchar name "名前"
        varchar email "メールアドレス"
        date birthdate "生年月日"
    }

    watch_record {
        bigint id PK
        bigint member_id FK "記録した会員"
        varchar target_name "対象者名"
        varchar status "状態"
        varchar memo "メモ"
        datetime recorded_at "記録日時"
    }
```

## ローカル環境での起動方法

**必要なもの**：Java 21、Node.js 22.22 以上、Docker Desktop

以降のコマンドは、特に断りがなければ `README.md` があるフォルダ（以下「ルート」）で実行します。

**① `.env` を作る（初回だけ）**

ルートにある `.env.example` をコピーして、同じ場所に `.env` という名前で保存します。  
`.env` の中の `ここに自分で決めた…` と書かれた部分を、半角英数字の値に書き換えます。  
`INITIAL_MEMBER_LOGIN_ID` と `INITIAL_MEMBER_PASSWORD` が、ログインに使う ID とパスワードになります。

> **注意：パスワードを Git に上げないでください。**  
> `.env` は `.gitignore` に入っているので、通常は Git の対象になりません。コミットの前に `git status` を実行して、`.env` が含まれていないことを確認してください。  
> `.env.example` は見本なので、本物のパスワードは書かないでください。  
> もし `.env` を誤ってコミットしてしまったら、Git の履歴に残り続けるため、パスワードを別のものに変更してください。

**② DB（MySQL）を起動する**

```bash
docker compose up -d
```

**③ backend（Spring Boot）を起動する**

IntelliJ IDEA または Eclipse で `backend` フォルダを Maven プロジェクトとして開き、[MypageApplication.java](backend/src/main/java/com/example/mypage/MypageApplication.java) を実行します。

**④ frontend（React）を起動する**（別のターミナルで）

```bash
cd frontend
npm install   # 初回だけ実行します
npm run dev
```

**⑤ ブラウザで開く**

http://localhost:5173 を開き、`.env` で決めた ID とパスワードでログインします。

## フォルダ構成

```text
backend/src/main/java/com/example/mypage/
├── config/       設定（セキュリティ、初期会員の作成）
├── controller/   API の入り口（ログイン状態の確認、見守り記録の API）
├── service/      業務の処理（ログイン中の会員の記録だけを扱う）
├── repository/   DB の読み書き
├── entity/       テーブルに対応するクラス（Member、WatchRecord）
└── dto/          画面とやり取りするデータの形

frontend/src/
├── pages/        画面（ログイン、記録一覧、記録登録・編集）
├── components/   共通部品（ヘッダー）
└── api/          サーバーとの通信（fetch はここにまとめる）
```
