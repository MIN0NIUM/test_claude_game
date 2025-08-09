# GitHub セットアップ手順

## 1. GitHubでリポジトリを作成
- https://github.com/new にアクセス
- リポジトリ名: `test_claude_game`
- Public に設定
- README、.gitignore、ライセンスは追加しない
- "Create repository" をクリック

## 2. リモートリポジトリを追加してプッシュ
```bash
# リモートリポジトリを追加（YOUR_USERNAMEを実際のGitHubユーザー名に変更）
git remote add origin https://github.com/YOUR_USERNAME/test_claude_game.git

# ファイルをプッシュ
git push -u origin master
```

## 3. GitHub Pagesを有効にする
- GitHubのリポジトリページに移動
- "Settings" タブをクリック
- 左サイドバーの "Pages" をクリック
- Source で "Deploy from a branch" を選択
- Branch で "master" を選択
- Root ディレクトリを選択
- "Save" をクリック

## 4. アクセスURL
GitHub Pagesが有効になると、以下のURLでゲームにアクセスできます：
`https://YOUR_USERNAME.github.io/test_claude_game/space-invaders.html`

数分後にサイトが利用可能になります。