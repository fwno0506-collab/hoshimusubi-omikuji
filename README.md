# 星結びおみくじ

**今日の気分を切り替えたいときに。おみくじを引き、気になった言葉をあとから見返せるWebアプリです。**

[公開デモを開く](https://hoshimusubi-omikuji.onrender.com)。しばらく利用がないと、最初の表示まで時間がかかることがあります。ログイン画面に確認用アカウントの入力ボタンがあります。

## アプリケーション概要

- おみくじを引くと、運勢・一言・ラッキーアイテム・ラッキーカラーが表示され、ログイン中の会員の履歴に保存されます。
- 履歴は一覧表示・検索ができ、各結果にメモを書いたり、不要な結果を削除したりできます。
- 音をオンにすると結果を読み上げます。「声で読む」ボタンでも聞き直せます。
- 紹介トップ、使い方、2027年最強運ランキングはログインなしで利用できます。

## 開発した背景

一日の始まりや気持ちを切り替えたいときに、短い言葉を受け取れるものを作りたいと思い、占いを題材に選びました。結果を引いて終わる形から、後で見返してメモを足せる形にすると、ログインとデータベースを使う理由が自然に生まれると考えました。

## 工夫した点・苦労した点

### 自分で考えて決めたこと

- **見返すための履歴を作る。** おみくじの言葉をあとから見返せるように、結果はログインした会員ごとに保存する形を選びました。今日の結果を引く画面と、過去の結果を探してメモを書く画面を分けました。
- **今回はおみくじに絞る。** 開発途中ではタロットも試しましたが、提出版では、朱色の筒を押して今日の運勢を引く体験に絞り、運勢は6種類にしました。
- **読み上げとBGMを使う場面を決める。** 読み上げは引いた直後に流し、履歴を見返すときは自動再生しない形にしました。読み上げ中も雰囲気が続くよう、BGMは約6割まで下げ、声が終わったら戻す設定にしました。

### 仕組みを理解するうえで押さえたこと

筒を押すと、ReactがSpring Bootの抽選APIを呼びます。Spring Bootはログイン中の会員に結果をひも付けてデータベースに保存し、その結果をReactへ返します。画面を閉じても結果を見返せるのは、この時点で保存されるためです。

履歴の詳細・編集・削除では、サーバー側で結果IDとログイン中の会員の両方を条件にします。たとえば画面のURLに別の結果IDが入っても、その会員の結果として見つからなければ404を返します。これが、会員と結果を1対多で持つことを、実際のアクセス制御につなげている部分です。

### つまずいたことと解決方法

- **入口でBGMが鳴らず、映像との切り替えもうまくいかなかった。** 自動再生が制限される場合に備え、「タップして始める」の操作で音を再生できる状態にしました。オープニング中はBGMを流さず、終了またはスキップをきっかけに曲の先頭から流します。
- **iPhoneで、読み上げ中にBGMを下げる処理が効きにくかった。** 音量調整をWeb Audioの`GainNode`に移し、声の開始と終了に合わせて音量を滑らかに変えるようにしました。画面を再度タップしても、進行中の音量変更を中断しないようにしています。
- **公開先の起動直後に、保存済みの履歴が空に見えることがあった。** 読み込みの失敗と、履歴が本当に0件の場合の表示を分けました。一時的な接続エラーや502・503・504では読み込みを再試行します。

### 生成AIの利用と自分で確認したこと

実装の出発点は、講座の会員マイページのサンプルです。上で挙げた仕様や画面の流れを自分で決め、その内容を伝えて、AIエージェント経由でCodex CLIにSpring BootとReactのコード作成・修正を依頼しました。

| ツール | 使用したこと |
| --- | --- |
| Codex CLI（Sol） | Java／Spring BootとReactのコード作成・修正、エラーの原因調査、READMEと公開手順の下書き |
| Codex（Astra） | おみくじ画面の星空・筒の演出、パララックス背景、オープニング映像の試作 |
| Flow Music | BGM「Sacred Divination」の生成。使う部分を選び、冒頭を編集して組み込み |
| AivisSpeech | 読み上げに使う音声部品の事前生成。公開アプリでは、用意したMP3部品を使う |

スマホとPCで、画面の表示、音と演出のタイミングを見比べました。自分で修正を判断した例がログイン画面です。おみくじ画面と並べたときに夜空の見え方が違ったため、両方で同じ背景の描画処理を使うよう修正を依頼しました。

## デモ画像

| 紹介トップ | 使い方 |
| --- | --- |
| ![タイトルと各機能への入口](docs/images/top.png) | ![おみくじと履歴の使い方](docs/images/guide.png) |

| オープニング | ログイン |
| --- | --- |
| ![冒頭の映像とスキップ操作](docs/images/opening.png) | ![ログイン画面と確認用アカウントの案内](docs/images/login.png) |

| おみくじを引く | 履歴一覧 | 履歴詳細 |
| --- | --- | --- |
| ![筒を振って結果を引く画面](docs/images/draw.png) | ![履歴を表示して検索する画面](docs/images/history.png) | ![選んだ結果の詳細とメモ編集](docs/images/detail.png) |

## 画面遷移

```mermaid
flowchart LR
    Opening[入口・オープニング] --> Top[紹介トップ]
    Top --> Guide[使い方]
    Top --> Ranking[2027年ランキング]
    Top --> Login[ログイン]
    Login --> Draw[おみくじを引く]
    Draw -->|結果と音声を保存| Result[おみくじの結果を表示]
    Result -->|履歴を開く| History[履歴一覧・検索]
    History --> Detail[履歴詳細・メモ編集・削除]
```

## 使用技術と構成

| 分野 | 技術 |
| --- | --- |
| フロントエンド | React / React Router / Vite |
| バックエンド | Java 21 / Spring Boot / Spring Security / Spring Data JPA |
| データベース | ローカルはMySQL 8.4（Docker）、公開環境はTiDB Cloud |
| 画面・音声 | Canvas / Web Audio / 合成済みのMP3音声部品 |

Reactは画面と操作を担当し、Spring BootのControllerがAPIを受け付けます。Serviceで抽選や履歴の処理を行い、Repositoryでデータベースに保存・検索します。ログイン後のPOSTでは、ReactがCSRFトークンをヘッダーで送ります。

抽選結果は先に用意しておき、実際に引いたときに、その結果に合う4つのMP3部品を組み立てて結果と一緒に保存します。音声部品は運勢6・一言14・アイテム16・カラー16の計52個です。Reactは保存済み音声の読み込みを始め、結果の表示に合わせて再生します。

公開時はReactのビルドをSpring Bootに同梱し、画面とAPIを同じURLで配信します。

```mermaid
flowchart LR
    Browser[ブラウザ] -->|画面とAPI| Render[Render：React + Spring Boot]
    Render -->|データベース接続| DB[TiDB Cloud]
```

## ER図

会員（`member`）1人が複数の占い結果（`fortune_result`）を持ちます。ランキング（`ranking_2027`）は会員の履歴とは独立していて、起動時にCSVから12星座×12干支×4血液型の576通りを読み込みます。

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
    ranking_2027 {
        int rank_no PK
        varchar zodiac
        varchar eto
        varchar blood
    }
```

`member.password`にはBCryptでハッシュ化した値を保存します。`fortune_type`と`card_position`は初期実装から残る項目です。現在の抽選はおみくじのみなので、結果の種別は固定で、カードの向きは空欄です。

## ローカル環境での起動方法

Java 21、Node.js 22.22以上、Docker Desktopが必要です。リポジトリのルートで次を実行し、`.env`のDBと初期会員の値をローカル用に設定します。

```bash
cp .env.example .env
docker compose up -d
```

バックエンドを起動します。

```bash
cd backend
./mvnw spring-boot:run
```

別のターミナルでフロントエンドを起動します。

```bash
cd frontend
npm ci
npm run dev
```

[http://localhost:5173](http://localhost:5173) を開き、`.env`で設定した初期会員でログインします。

## API一覧

| メソッド | URL | 内容 | ログイン |
| --- | --- | --- | --- |
| GET | `/api/auth/status` | ログイン状態を確認 | 不要 |
| POST | `/api/login` | ログイン | 不要 |
| POST | `/api/logout` | ログアウト | 必要 |
| GET | `/api/ranking` | 星座・干支・血液型の組み合わせから順位を取得 | 不要 |
| GET | `/api/fortunes` | 履歴の一覧と検索 | 必要 |
| GET | `/api/fortunes/{id}` | 履歴の詳細 | 必要 |
| GET | `/api/fortunes/{id}/voice` | 保存済みの読み上げ音声 | 必要 |
| POST | `/api/fortunes/prepare` | 次の抽選結果を保存前に用意 | 必要 |
| POST | `/api/fortunes/draw` | おみくじを引き、結果と音声を保存 | 必要 |
| POST | `/api/fortunes/{id}/update` | メモを更新 | 必要 |
| POST | `/api/fortunes/{id}/delete` | 履歴を削除 | 必要 |

## フォルダ構成

```text
backend/src/main/java/com/example/mypage/  API、業務処理、DBアクセス
backend/src/main/resources/              DB設定、ランキングCSV、音声部品
frontend/src/                           Reactの画面、API呼び出し、演出
docs/images/                            デモ画像と画面遷移図
```
