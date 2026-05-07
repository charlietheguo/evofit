# 一步一步把 EvoFit 推到 GitHub

你的电脑上需要能运行 **Git**。若命令行里输入 `git --version` 提示「找不到命令」，请先完成 **第 0 步**。

---

## 第 0 步：安装 Git（若还没有）

1. 打开：<https://git-scm.com/download/win>  
2. 下载并安装，安装时保持默认选项即可（建议勾选 **「Add Git Bash to PATH」** 或与 PATH 相关的选项）。  
3. **关掉并重新打开** PowerShell / Cursor 终端。  
4. 在项目目录执行：
   ```powershell
   git --version
   ```
   应显示类似 `git version 2.x.x`。

**不想用命令行？** 可改用 **GitHub Desktop**：<https://desktop.github.com/>  
安装后用图形界面「Add existing repository」选 `e:\FitQuest`，再 Publish。

---

## 第 1 步：在 GitHub 上新建空仓库

1. 浏览器登录 <https://github.com>。  
2. 右上角 **+** → **New repository**。  
3. **Repository name**：例如 `evofit` 或 `EvoFit`。  
4. 选 **Public**（或 Private，按你意愿）。  
5. **不要**勾选 “Add a README” / “Add .gitignore”（保持空仓库，避免第一次推送冲突）。  
6. 点 **Create repository**。  
7. 复制页面上显示的仓库地址（二选一）：  
   - HTTPS：`https://github.com/你的用户名/仓库名.git`  
   - 或 SSH：`git@github.com:你的用户名/仓库名.git`（需先配置 SSH 密钥）。

---

## 第 2 步：在项目里初始化 Git 并提交

在 **PowerShell** 里执行（路径按你的实际目录改）：

```powershell
cd e:\FitQuest

git init
git branch -M main
git add .
git status
git commit -m "chore: initial commit — EvoFit beta web app"
```

若提示需要配置用户信息（第一次用 Git）：

```powershell
git config --global user.name "你的名字或昵称"
git config --global user.email "你的邮箱（建议与 GitHub 一致）"
```

再执行一次 `git commit`。

---

## 第 3 步：关联远程并推送

把下面的 URL 换成 **第 1 步** 里你复制的地址：

```powershell
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

- 若使用 **HTTPS**，GitHub 可能要求登录：建议用 **Personal Access Token（PAT）** 当作密码（GitHub 已不推荐账户密码）：  
  **Settings → Developer settings → Personal access tokens**  
- 若使用 **SSH**，请先在 GitHub 添加本机公钥，并把 `remote` 改成 SSH 地址。

推送成功后，在浏览器打开你的仓库页面，应能看到所有文件（含 `src/`、`package.json`、`DEPLOY_VERCEL.md` 等）。

---

## 第 4 步：以后改代码怎么更新 GitHub

```powershell
cd e:\FitQuest
git add .
git commit -m "describe your change"
git push
```

---

## 常见情况

| 现象 | 处理 |
|------|------|
| `git` 不是内部或外部命令 | 完成第 0 步，或改用 GitHub Desktop。 |
| `remote origin already exists` | 先 `git remote remove origin`，再重新 `git remote add origin ...`。 |
| 推送被拒绝（non-fast-forward） | 若你在网页上新建了 README，需先 `git pull origin main --rebase` 再 `git push`，或按 GitHub 提示操作。 |
| 不想提交 `node_modules` | 本仓库已有 `.gitignore`，一般不会被加入；若被加入，检查 `.gitignore` 是否包含 `node_modules`。 |

---

## 和 Vercel 的关系

代码在 GitHub 上之后，到 Vercel **Import** 这个仓库，按 `DEPLOY_VERCEL.md` 配置构建即可。
