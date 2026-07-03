# Sec Feed — スマホ用セキュリティニュースリーダー

PC を落としていても、スマホのブラウザ／ホーム画面アプリからいつでも見られる、カード型のセキュリティニュースリーダー。

Cowork が生成したニュースを `news.json` として GitHub に push すると、GitHub Pages が静的サイトとして配信し、スマホで読める。**表示側はクラウド上の静的サイトなので、PC の起動状態に依存しない。**

```
PC: Cowork がニュース収集 → news.json を更新 → git push
              │
              ▼
GitHub Pages（クラウド・常時配信）
              │
              ▼
スマホ: ブラウザ / ホーム画面のPWAで閲覧（PCが落ちててもOK）
```

## ファイル構成

| ファイル | 役割 | 更新するのは |
|---|---|---|
| `index.html` | 表示本体（カードUI・検索・フィルタ） | 最初だけ |
| `sw.js` | Service Worker（オフライン表示・PWA化） | 最初だけ |
| `manifest.webmanifest` | ホーム画面追加用 | 最初だけ |
| `icon-192.png` / `icon-512.png` | アプリアイコン | 最初だけ |
| `news.json` | **ニュースデータ** | Cowork が毎回 |
| `COWORK_WORKFLOW.md` | Cowork 側の指示書 | — |

## デプロイ手順（最初の一回）

1. GitHub で新しいリポジトリを作る（例: `sec-feed`, public）
2. このフォルダの中身を全部 push する
   ```bash
   git init
   git add .
   git commit -m "init: sec feed reader"
   git branch -M main
   git remote add origin https://github.com/<自分のユーザー名>/sec-feed.git
   git push -u origin main
   ```
3. GitHub リポジトリの **Settings → Pages** で
   Source を「Deploy from a branch」、Branch を `main` / `root` にして保存
4. 数十秒後、`https://<ユーザー名>.github.io/sec-feed/` で公開される

> private リポジトリでも GitHub Pages を使える場合があるが、無料枠だと public が確実。
> ニュースの要約に社外秘は載せないので public で問題ないはず。

## スマホでアプリとして使う

1. スマホのブラウザで公開URLを開く
2. iOS Safari: 共有 → 「ホーム画面に追加」／ Android Chrome: メニュー →「アプリをインストール」
3. ホーム画面のアイコンから起動すると、アドレスバーなしのアプリUIで開く
4. 一度開けばオフラインでも前回分が表示される（Service Worker がキャッシュ）

## Cowork との接続

`COWORK_WORKFLOW.md` を Cowork のプロジェクトにフォルダ指示として置くと、
Cowork がスキーマ通りに `news.json` を追記して push できる。
`/schedule` で定期実行にすれば、金曜の朝に勝手に更新される運用になる。

## この方式が Dispatch より良い点

- **PC の起動状態に依存しない**（Dispatch は PC 常時起動が前提）
- CVE ダイジェスト・writeup キュレーションも同じ `news.json` に流し込めば1アプリで完結
- 既存の Vite/PWA/GitHub Pages スタックと同じで、新しく覚えることがほぼない
