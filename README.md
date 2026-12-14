# ドラッグストア会員マイページ

## 1. このリポジトリについて

動画講義のサンプルコードをポートフォリオの手本とするにあたって、修正すべき4点を反映したサンプルです。

- 題材は元サンプルから変えてあります。
- 機能は「ログイン」「会員情報の表示・編集」「ログアウト」だけ。
- 構成は元サンプルのchapter7ブランチに合わせてあります。

## 2. 動かし方

**必要なもの**：Java 21、Node.js 22.22 以上、Docker Desktop

**① GitHub からソースコードを取得する（初回だけ）**

```bash
git clone https://github.com/qianye-zhesheng/portfolio-sample.git
cd portfolio-sample
```

以降のコマンドは、特に断りがなければ`README.md`があるフォルダ（以下「ルート」）で実行します。

**② `.env` を作る（初回だけ）**

`.env.example`をコピーして`.env`を作る。

`.env` の `ここに自分で決めた…` と書かれた 3 か所を、半角英数字の値に書き換えます。

`INITIAL_MEMBER_LOGIN_ID` と `INITIAL_MEMBER_PASSWORD` が、ログインに使う ID とパスワード。

**③ DB（MySQL）を起動する**

```bash
docker compose up -d
```

**④ backend（Spring Boot）を起動する**

IntelliJ IDEA または Eclipse で `backend` フォルダを Maven プロジェクトとして開き、[MypageApplication.java](backend/src/main/java/com/example/mypage/MypageApplication.java) を実行します。

**⑤ frontend（React）を起動する**（別のターミナルで）

```bash
cd frontend
npm install   # このコマンドは初回だけ行います。毎回行う必要はありません。
npm run dev
```

**⑥ ブラウザで開く**

http://localhost:5173 を開き、`.env` で決めた ID とパスワードでログインします。

## 3. 各ポイントの解説

### ① フォルダ構成


```text
backend/src/main/java/com/example/mypage/
├── config/       設定（セキュリティ、初期データ）
├── controller/   API の入り口
├── service/      業務の処理
├── repository/   DB の読み書き
├── entity/       テーブルに対応するクラス
└── dto/          画面とやり取りするデータの形

frontend/src/
├── App.jsx       URL と画面の対応だけを書く
├── pages/        画面
├── components/   共通部品（ヘッダー）
└── api/          サーバーとの通信（fetch はここだけ）
```

### ② CSRF トークン

CSRF は、ログイン中の利用者に罠サイトを開かせ、本人の意図しないリクエストを（本人のブラウザから）送らせる攻撃です。  
対策として、サーバーがランダムなトークンを Cookie に保存させ、POST などのリクエストのたびに、その値をヘッダーにつけて送るようにします。  
罠サイトはこの Cookie の値を読めないため、正しいヘッダーをつけられません。

- [SecurityConfig.java](backend/src/main/java/com/example/mypage/config/SecurityConfig.java)：CSRF 対策を無効にせず、`csrf.spa()` で React アプリ向けに設定して、トークンを Cookie で渡します。
- [client.js](frontend/src/api/client.js)：POSTリクエストを送るたびに、Cookie を読み、`X-XSRF-TOKEN` ヘッダーをつけて、トークンを送ります。

クライアントサイドからPOSTリクエストを送るときは、JavaScript標準の`fetch`関数ではなく、
[client.js](frontend/src/api/client.js) の`apiPostForm`関数（フォーム形式）か`apiPostJson`関数（JSON 形式）を使ってください。

### ③ パスワードを Git で管理しない

公開リポジトリのコードにパスワードを書くと、誰でも見られます。  
秘密の値は、 Git に上げない `.env` に書きます。

- [.gitignore](.gitignore)：`.env` を Git の対象外にします。
- [.env.example](.env.example)：必要な値の見本（ダミー）です。
- [DataInitializer.java](backend/src/main/java/com/example/mypage/config/DataInitializer.java)：`.env` の値で初期会員を作り、パスワードは BCrypt でハッシュ化して保存します。値が空なら起動を止めます。

**よくあるエラー**

- `INITIAL_MEMBER_LOGIN_ID または INITIAL_MEMBER_PASSWORD が設定されていません` → `.env` に値を書く。
- `The "MYSQL_DATABASE" variable is not set`（docker compose 実行時）や `Access denied for user '${MYSQL_USER}'`（backend 起動時）→ ルートに `.env` がない（`.env.txt` などになっていないか確認）。
- `Communications link failure`（backend 起動時）→ DB が起動していない。`docker compose ps` で確認し、止まっていれば `.env` があるか確認してから「2. 動かし方」の③をやり直します。
- `.env` のパスワードを変えたのにログインできない → 初期会員は未作成のときだけ作られます。`docker compose down -v`（**DB のデータはすべて消えます**）のあと「2. 動かし方」の③からやり直します。

### ④ React Router

- [main.jsx](frontend/src/main.jsx)：全体を `<BrowserRouter>` で包む。
- [App.jsx](frontend/src/App.jsx)：`<Routes>` / `<Route>` で URL と画面を対応させる。
- [Header.jsx](frontend/src/components/Header.jsx)、[LoginPage.jsx](frontend/src/pages/LoginPage.jsx)：リンクは `<Link>`、処理後の移動は `useNavigate()`。
- [MemberPage.jsx](frontend/src/pages/MemberPage.jsx)：未ログイン（401）なら `/login` へ移動。

## 4. 自分のポートフォリオに取り入れるときの注意

### 自分のリポジトリを作る

このリポジトリのサンプルを元に、自分のポートフォリオを作成する際は、  
GitHubから clone したフォルダは使わず、必ず以下の手順に従ってください。

**！！このリポジトリに直接コミット・プッシュはしないでください！！**  

1. GitHub のこのリポジトリのページで「Code」→「Download ZIP」を押し、展開する  
（フォルダ名は `portfolio-sample-main` になるので、好きな名前に変えて構いません）
2. GitHub上で自分用の新しいリポジトリを作る（README や .gitignore は追加しない）
3. 展開したフォルダで、次のコマンドを実行する。

```bash
git init
git add .
git status    # .env が含まれていないことを確認する
git commit -m "最初のコミット"
git branch -M main
git remote add origin https://github.com/<自分のユーザー名>/<自分のリポジトリ名>.git
git push -u origin main
```

### 気をつけること

- `.env` を誤ってコミットしてしまったら、別のパスワードに変更してください。  
（一度コミットしてしまうと、Git の履歴として残り続けるため）
- コミット前に `git status` で `.env` が出ていないか確認しましょう。
- `.env.example` には本物の値を書かないようにします。
- `application.yml` の `ddl-auto: update` は学習用の設定です。  
本番用には、`ddl-auto: validate`や`ddl-auto: none`を設定してください。

## ライセンス

このリポジトリのコードは **MIT-0 ライセンス**です（全文は [LICENSE](LICENSE)）。

### できること

- コピーして、自分のポートフォリオの土台にしてよい
- 自由に書き換えてよい
- 自分のリポジトリで公開してよい
- 作者名やライセンス文を残す必要はない（`LICENSE` ファイルは消しても、自分のものに書き換えてもよい）

ただし、このコードを使って何か問題が起きても、作者は責任を負いません。

### 例外：作者が書いていないファイル

`backend/mvnw`、`backend/mvnw.cmd`、`backend/.mvn/wrapper/` は、Maven が用意しているファイルで、  
**Apache License 2.0** というライセンスです。ファイルの先頭にあるライセンスの説明文は消さずに、そのまま使ってください。

## サポート期限

このリポジトリは、2027年1月までは随時必要な更新を行いますが、それ以降は更新を行いません。  
あらかじめご了承ください。