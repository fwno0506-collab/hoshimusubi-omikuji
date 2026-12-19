# よるの占い部屋

**星に聞いて、今日の運勢を引く。引いた結果は、履歴に残る。**

まずはシンプルなおみくじです。朱色の筒を押すと今日の運勢（大吉・吉・中吉・小吉・末吉・凶）と一言メッセージ、ラッキーアイテム、ラッキーカラーが出てきます。追加として、タロット（大アルカナ22枚、正位置・逆位置あり）も引けます。結果は声で読み上げられ、履歴としてデータベースに保存されるので、あとから見返したり、メモを書いたり、消したりできます。

## 概要

- ログインした会員がおみくじを引くと、結果がデータベースに保存されます（登録）。タロットも同じ形で保存されます
- 履歴の一覧表示と、運勢での検索ができます（表示・検索）
- 履歴の詳細でメモの編集と削除ができます（更新・削除）。一覧では左スワイプでゴミ箱へ捨てることもできます
- 引いた瞬間に、データベースに保存された音声（AivisSpeech・まいの声mp3）が自動で再生されます。「声で読む」ボタンで聞き直しもできます。音声が無いときはブラウザの読み上げ機能で読みます
- 紹介トップと使い方は、ログインなしで見られます

## 背景

毎日少しだけ前向きになれるものを作りたくて、占いを題材にしました。引いて終わりではなく、結果を履歴に残して見返せる形にすることで、ログインとデータベースを使う理由が自然に生まれるアプリを目指しました。夜空・星・月の見た目と、カードがめくれる動きで、占いらしい雰囲気を出しています。

## 工夫した点・苦労した点

- 運勢は大吉が少し出にくく、凶も少しだけ出るように重みを付けました
- ログインは「自分の履歴を守る鍵」として、他人の履歴は見えない形にしました（他人のものは 404 になります）
- CSRF トークンを無効化せず、React 向けに正しく設定しました
- パスワードはコードに書かず `.env` に置き、BCrypt でハッシュ化して保存します
- 読み上げ音声は、占いを引いたときにAivisSpeech Engine（まいの声、speaker 1431611904、速さ1.05・高さ0.03）で作り、ffmpegでmp3に変換して、データベースの `fortune_result.voice_mp3`（LONGBLOB）に保存します。引いた瞬間に、変換されたmp3がデータベースから読み込まれて自動再生されます（次におみくじを引いたら、その新しい結果の保存済み音声が鳴ります。履歴では読まない）。音声作成は裏で行うので占いの表示は待たされず、できあがり次第その音声が鳴ります。音オフのときは自動再生しません。エンジンやffmpegが無い環境では音声なしで保存され、画面はブラウザの読み上げ機能（speechSynthesis）に自動で切り替わります。エンジンのURLは `.env` の `AIVIS_ENGINE_URL` で変えられます
- おみくじ画面の見た目は「星結び」として凝らしました（朱色の筒を押すと揺れて札が飛び出しカードがめくれる、大吉は金の紙吹雪と光の輪）。背景はパララックスで、夕方から夜、朝へ約36秒で一巡します。スマホで背景に触れる／PCでマウスを動かすと、手前の松と遠くの富士山が違う速さで動きます。右上の「？」→「背景の時間帯」で夕方・夜・朝に固定もできます。外部素材は使わず、筒も空も山も描画で作っています。タロットは3Dフリップ、履歴は運勢ごとの色分けと左スワイプ削除です。トップ（占いを引く画面）は余白なしの全画面表示で、おみくじ画面だけを置いています。履歴は別ページ（/history）で、画面右上の小さな「履歴」ボタンから移動します。
- ログイン画面の前には8秒のオープニングPVを入れました（流れ星を追って湖上の鳥居をくぐり、朱色の筒が回転して札の光から「星結び」の題字が浮かび、終わるとログイン画面へ）。画面の向きで縦版（720×1280）と横版（1280×720）を1本だけ読み込み、消音で始まり左下のボタンで音が出ます。右下からスキップでき、自動再生が止められている端末や動きを減らす設定では中央の再生ボタンで開始します。ログイン処理・CSRF・履歴保存はそのままです
- アイコンは絵文字を使わず、細い線のSVGピクトグラムを自作しました（月・スピーカー・ゴミ箱・検索・メモ・タロットの記号など。文字ラベルも残して分かりやすくしています）
- 効果音も外部音源を使わず、Web Audio で自作しました（筒のカラカラ、札が飛ぶシュッ、カードが出る紙の音、大吉のキラキラ音。タロットは紙の音だけ）。占い画面で音のオン／オフを切り替えられ、設定は保存されます

## デモ画像

| 紹介トップ | 使い方 |
| --- | --- |
| ![紹介トップ](docs/images/top.png) | ![使い方](docs/images/guide.png) |

| オープニング（8秒PV） | ログイン |
| --- | --- |
| ![オープニング](docs/images/opening.png) | ![ログイン](docs/images/login.png) |

| 占いを引く |  |
| --- | --- |
| ![占いを引く](docs/images/draw.png) |  |

| 履歴一覧 | 履歴詳細 |
| --- | --- |
| ![履歴一覧](docs/images/history.png) | ![履歴詳細](docs/images/detail.png) |

| タロット（追加） |  |
| --- | --- |
| ![タロット](docs/images/tarot.png) |  |

## 使用技術

| 分野 | 技術 |
| --- | --- |
| フロントエンド | React / React Router / Vite |
| バックエンド | Spring Boot（Java 21）/ Spring Security / Spring Data JPA |
| データベース | MySQL 8.4（Docker） |
| その他 | 読み上げ音声（AivisSpeech・まい、無ければ speechSynthesis）／効果音（Web Audio） |

## ER図

会員（member）1人が、占い結果（fortune_result）をたくさん持ちます（1対多）。

![ER図](docs/images/er-diagram.png)

```mermaid
erDiagram
    member ||--o{ fortune_result : "引く"
    member {
        bigint id PK
        varchar login_id
        varchar password
        varchar name
        varchar email
        date birthdate
    }
    fortune_result {
        bigint id PK
        date fortune_date
        varchar fortune_type
        varchar fortune
        varchar card_position
        varchar message
        varchar lucky_item
        varchar lucky_color
        longblob voice_mp3
        varchar memo
        datetime created_at
        bigint member_id FK
    }
```

## ローカル環境での起動方法

**必要なもの**：Java 21、Node.js 22.22 以上、Docker Desktop

以降のコマンドは、特に断りがなければ `README.md` があるフォルダ（以下「ルート」）で実行します。

**① `.env` を作る（初回だけ）**

ルートにある `.env.example` をコピーして、同じ場所に `.env` という名前で保存します。
`.env` の中の値を、半角英数字の値に書き換えます。
`INITIAL_MEMBER_LOGIN_ID` と `INITIAL_MEMBER_PASSWORD` が、ログインに使う ID とパスワードになります。

> **注意：パスワードを Git に上げないでください。**
> `.env` は `.gitignore` に入っているので、通常は Git の対象になりません。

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

http://localhost:5173 を開くと紹介トップが出ます。「ログインして占う」から、`.env` で決めた ID とパスワードでログインしてください。

## フォルダ構成

```text
backend/src/main/java/com/example/mypage/
├── config/       設定（セキュリティ、初期会員の作成）
├── controller/   API の入り口（ログイン状態の確認、占いの API）
├── service/      業務の処理（占いを引く、履歴の検索・削除）
├── repository/   DB の読み書き
├── entity/       テーブルに対応するクラス（Member、FortuneResult）
└── dto/          画面とやり取りするデータの形

frontend/src/
├── pages/        画面（トップ、使い方、ログイン、占い、履歴、詳細）
├── components/   部品（ヘッダー、星空）
├── api/          サーバーとの通信
└── utils/        読み上げなどの小さな道具
```

- ラッキーアイテム（16候補）とラッキーカラー（16候補）、一言メッセージ（14候補）は、運勢とは別に引くたびにランダムに選ばれます。同じ運勢でも毎回変わります。
