# Publish MediCare to GitHub from Windows

Suggested new repository: https://github.com/100925/MediCare. Use your actual URL if you choose a different name. Keep this project separate from CareerConnect.

## Member 1 — first project import

1. Run the extracted project and tests using the root README.
2. On GitHub create **MediCare** under **100925**. Initialize it with a README so main already exists. If you already have a repository, check its contents first; the instructions below are for a new repo containing only the initial README.
3. Open a PowerShell terminal in the **extracted project folder containing package.json**. Run:

```powershell
$sourceFolder = (Get-Location).Path
$repoFolder = Join-Path $env:USERPROFILE "Downloads\MediCare-repo"
git clone https://github.com/100925/MediCare.git "$repoFolder"
Set-Location "$repoFolder"
git switch -c setup/medicare-baseline
robocopy "$sourceFolder" "$repoFolder" /E /XD node_modules dist data .git /XF .env .env.local *.log
git status --short
git add .
git diff --cached --stat
git commit -m "Add runnable MediCare hospital management baseline"
git push -u origin setup/medicare-baseline
```

The destination must be separate from the ZIP folder. Robocopy normally reports exit code 1 when it copies files successfully. Review the staged names before committing. The included .gitignore excludes dependencies, local records, secrets and generated builds.

4. On GitHub open **Compare & pull request**, set base to **main**, review the files and merge the setup PR. The baseline PR is separate from your three individual feature PRs.
5. In repository Settings → Collaborators, invite Members 2 and 3 using their GitHub usernames. Share the confirmed repository URL and the relevant message from TEAM.md. Each member should accept their invitation before pushing.

## Each member — one feature branch at a time

Members 2 and 3 clone the repository after the setup PR is merged. Member 1 already has the clone. Open the clone in VS Code. Start each branch from an updated main. Example for Member 1:

```powershell
git switch main
git pull --ff-only origin main
git switch -c feature/patient-discovery
npm.cmd ci
```

Implement and verify the first assigned change, inspect git diff, then stage just its files and commit. Repeat for your five completed tasks. Write commit messages that describe the actual changes. For example, after implementing the specialty filter:

```powershell
git add -p
git commit -m "Filter doctor directory by specialty"
npm.cmd test
npm.cmd run build
git push -u origin feature/patient-discovery
```

For newly created files, use git add with the filename before committing. Open the branch PR, describe the five changes, add test results, and request a teammate review. After merge, update main and start the next assigned branch. Use GitHub's **Create a merge commit** option if the project assessment counts all individual commits on main. Every member contributes 15 meaningful commits across 3 branches and submits 3 feature PRs. Team total: 45 feature commits and 9 feature PRs, plus the initial setup PR.
