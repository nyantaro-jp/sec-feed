# Cowork ワークフロー指示（セキュリティニュース配信）

このリポジトリは「スマホから見るセキュリティニュースリーダー」の配信元です。
Cowork の役割は **`news.json` を更新して GitHub に push するだけ**。表示側 (index.html / sw.js など) は触らない。

## やること（毎回）

1. 収集したニュース各件を、下の **スキーマ**に沿って 1 オブジェクトにする
2. 既存の `news.json` を読み、`items` 配列の**先頭に新しい項目を追加**（重複 `id` はスキップ）
3. `updated` を現在時刻(ISO 8601, +09:00)に更新
4. 古い項目は 60 件を超えたら末尾から削る（任意）
5. `git add news.json && git commit -m "feed: YYYY-MM-DD" && git push`

## news.json スキーマ

```jsonc
{
  "updated": "2026-07-01T09:00:00+09:00",   // 最終更新時刻
  "items": [
    {
      "id": "2026-07-01-01",        // 一意ID。日付+連番でよい。重複排除に使う
      "title": "見出し",            // 必須
      "summary": "2〜3文の要約",    // 任意だが推奨。自分の観点(徳丸本の該当概念など)を1文足すと後で効く
      "severity": "critical",       // critical | high | medium | low | info のいずれか
      "cvss": 8.1,                  // 数値 or null
      "cve": "CVE-2026-1234",       // 文字列 or null
      "date": "2026-07-01",         // YYYY-MM-DD（並び替えキー）
      "tags": ["ssh","rce","web"],  // 小文字。バグクラスや領域で付ける
      "source": "Qualys",           // 出典名
      "url": "https://..."          // 元記事URL
    }
  ]
}
```

## severity の付け方（トリアージ基準）

表示の左カラーはこれで決まる。スマホでの一覧スキャン速度に直結するので、機械的に:

- **critical**: CVSS 9.0+ または 認証前RCE・実際に悪用中(ITW)
- **high**: CVSS 7.0–8.9 / 権限昇格・認証済みRCE・広く使われる製品の重大バグ
- **medium**: CVSS 4.0–6.9 / 条件付き・限定的な影響
- **low**: CVSS 0.1–3.9
- **info**: 脆弱性ではない話題（キャリア/制度/writeup/ツール更新など）

## 自分向けの絞り込み方針（任意）

bug bounty のターゲット観点で、`tags` は自分が深掘りしたいバグクラス
(例: `xss` / `ssrf` / `idor` / `session` / `sqli` / `auth`) を優先的に付けておくと、
リーダー側でタグをタップして関連だけ追える。

## 定期実行

Cowork のスケジュールタスクにして自動化できる:

> `/schedule` で「毎週金曜 9:00、今週のセキュリティニュースを収集して news.json を更新し push」
