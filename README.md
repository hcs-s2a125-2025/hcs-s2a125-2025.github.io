# HCS-S2A125-2025

ブラウザーで遊べる自作ゲームを公開しています。

**[作品一覧を開く](https://hcs-s2a125-2025.github.io/)**

## 公開中のゲーム

| 作品 | 内容 |
| --- | --- |
| [SHOOTOUT — FOOD FIGHT](https://hcs-s2a125-2025.github.io/games/shootout/) | 食べ物の絵文字で戦う、一撃で1ポイントのローカル対戦シューティング |
| [絵文字バトルアリーナ](https://hcs-s2a125-2025.github.io/games/battle/) | 絵文字キャラクターで戦う2人対戦アクション |
| [INSANE CLICKER](https://hcs-s2a125-2025.github.io/games/insane-clicker/) | クリックで集め、強化を購入して進めるクリッカー |
| [ROGUE — Emoji Dungeon](https://hcs-s2a125-2025.github.io/games/rogue/) | ダンジョンを探索するローグライク |

## SHOOTOUTの遊び方

PCでは1台のキーボード、スマホでは1台の画面上のボタンで2人対戦できます。1P、2Pの順に10種類の食べ物からキャラクターを選び、一撃で1ポイント、3ポイント先取です。最長7ラウンドで、3点に届かなければ得点の多い方が勝ち、同点は引き分けです。各ラウンドは30秒で、残り10秒から移動できる範囲が狭まります。相打ちと時間切れは得点なしです。キャラクターごとに通常攻撃・チャージ攻撃・特殊アクションが異なります。

| 操作 | 1P（画面下） | 2P（画面上） |
| --- | --- | --- |
| 左右に移動 | `A` / `D` | `←` / `→` |
| 攻撃／チャージ | `S` | `Enter` |
| 特殊アクション | `Space` | `Shift` |

- 移動キーを一度押すと、その方向に移動し続けます。逆方向のキーで向きを切り替えられ、端では自動で折り返します。
- 攻撃キーを短く押して離すと通常攻撃、長く押して離すとチャージ攻撃です。攻撃や特殊アクションにはエネルギーを使います。チャージ中以外はエネルギーが徐々に回復します。
- `Esc` で一時停止・再開。対戦画面上部のスライダーで両プレイヤーの移動速度を調整できます。

## ローカルで確認する

HTML・CSS・JavaScriptの静的サイトです。ビルドは不要です。Python 3が使える場合は、リポジトリのルートで次を実行してください。

```sh
python -m http.server 8000
```

- 作品一覧: `http://localhost:8000/`
- SHOOTOUT: `http://localhost:8000/games/shootout/`

対戦ルールのテストは `node --test games/shootout/tests/match.test.cjs` で実行できます。

## 演出を追加・調整するとき

ゲームのルールと、結果を見せる演出は分けています。命中や購入が確定したあとで短い演出を出し、演出を切っても得点・入力・セーブが変わらないようにしてください。点滅や画面全体の揺れよりも、変化した場所の色・形・数字を優先します。

- **SHOOTOUT:** 試合内の弾・着弾はCanvas 2D、タッチボタンの反応はCSS。外枠の装飾には既存の `game-hud` CSSを使用。
- **絵文字バトルアリーナ:** 既存のCanvas 2DとPixiJSの描画を利用。
- **INSANE CLICKER:** 強化・数値表示はHTML/CSS、既存の背景演出はPhaser。
- **ROGUE:** マップと状態表示はHTML/CSS。外部描画エンジンは不要。

動きを減らす端末設定（`prefers-reduced-motion`）でも、何が起きたかは文字や色で分かるようにします。

## ディレクトリ構成

```text
.
├── index.html             # 作品一覧
├── assets/                # 共通素材
└── games/
    ├── battle/            # 絵文字バトルアリーナ
    ├── shootout/          # SHOOTOUT — FOOD FIGHT
    │   ├── index.html
    │   ├── css/style.css
    │   └── js/game.js
    ├── insane-clicker/    # INSANE CLICKER
    └── rogue/             # ROGUE — Emoji Dungeon
```

公開には GitHub Pages を使用しています。リポジトリは公開されているため、APIキーや個人情報はコミットしないでください。
