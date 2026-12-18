# Install guide (no AI needed)

Follow this like a recipe. Do the steps in order and copy the grey boxes exactly. You don't need to know how to code.

## How the site works

- **GitHub** keeps the master copy of the site's code: <https://github.com/prius707/ingame-observer>.
- The **`main`** branch is the live site. Whenever `main` changes, GitHub's robot (called **Actions**) checks the code, builds the site and publishes it to <https://ingame.observer>. That takes about a minute.
- If the robot finds a mistake in the code, it stops, and the old site stays online.
- **Cloudflare** looks after the address. It points ingame.observer at GitHub, forwards dj@ingame.observer to your Gmail and sends prius.observer visitors to ingame.observer.

There's no server to install. To change the live site, you change `main` on GitHub.

## What do you want to do?

| I want to… | Go to |
| --- | --- |
| Fix a typo, add an event, change a link | [1. Small change, nothing to install](#1-small-change-nothing-to-install) |
| Run the site on my own computer | [2. Install on your computer](#2-install-on-your-computer) |
| Publish what I changed on my computer | [3. Put your change live](#3-put-your-change-live) |
| Take back something that went live | [4. Undo a change](#4-undo-a-change) |
| Run a private copy on the Unraid server | [5. Run it on the Unraid server](#5-run-it-on-the-unraid-server) |
| Rebuild the GitHub and Cloudflare setup | [6. Set everything up from zero](#6-set-everything-up-from-zero) |
| Fix an error | [7. When something goes wrong](#7-when-something-goes-wrong) |

New words are explained [at the bottom](#words-explained).

## 1. Small change, nothing to install

You can edit the site on GitHub's website.

1. Go to <https://github.com/prius707/ingame-observer> and sign in as **prius707**.
2. Press **t** on your keyboard (or click **Go to file**), type part of the file name and click the file:

   | To change… | Open |
   | --- | --- |
   | The events list | `src/events.ts` |
   | The clips | `src/clipsData.ts` |
   | Your name, email, socials and CV | `src/data.tsx` (type `data` to find it) |

3. Click the **pencil** (✏️) at the top right of the file.
4. Make your change. Only change words inside quotes, and leave every quote, comma and bracket where it was.
5. Click the green **Commit changes…** button. Write what you changed, for example `Fix typo in CV`. Leave **Commit directly to the main branch** picked, then click **Commit changes**.
6. Click the **Actions** tab at the top of the repo page and look at the newest row:
   - 🟡 **Yellow dot:** still working.
   - ✅ **Green check:** it's live. Look at ingame.observer in a private window, or do a hard refresh (see [part 7](#7-when-something-goes-wrong)).
   - ❌ **Red X:** the robot found a mistake, so the live site didn't change. Open the file again and fix it (usually a missing quote or comma), or [undo the change](#4-undo-a-change).

**Adding an event:** in `src/events.ts`, find the right year (for example `"year": 2026,`). Paste this on the line right below that year's `"events": [` and change the name. `game` is `"VALORANT"` or `"CS"`.

```
      {
        "name": "Name of the event",
        "game": "VALORANT"
      },
```

The site lists events in the same order as the file. Two events in the same year can't have the same name.

## 2. Install on your computer

Do this once per computer. It takes about 15 minutes and works on Windows and Mac.

### Step 1: Install these free apps

1. **GitHub Desktop**: <https://desktop.github.com>. Install it, open it and sign in with your GitHub account. It downloads and uploads the code for you.
2. **Node.js**: <https://nodejs.org>. Click the download button marked **LTS**, install it and keep the default options. On Windows, leave the box **Automatically install the necessary tools** unticked. Node.js is what runs the site on your computer.
3. **Visual Studio Code** (optional): <https://code.visualstudio.com>. A text editor that makes code easier to read.

Then **restart your computer**. That avoids the most common error, `'npm' is not recognized`.

### Step 2: Download the code

1. In GitHub Desktop, click **File → Clone repository…**
2. On the **GitHub.com** tab, click **prius707/ingame-observer**.
3. Click **Clone**. You now have a folder called `ingame-observer` inside `Documents/GitHub`.

### Step 3: Open a terminal

A terminal is a window where you type commands. In GitHub Desktop, click **Repository → Open in Command Prompt** (Windows) or **Repository → Open in Terminal** (Mac). If it says PowerShell instead, that works too.

Type this and press **Enter**:

```
node -v
```

You should see a version number. Anything from `v22.18` up is fine, like `v22.20.0`, `v24.11.1` or `v26.2.0`. If it's lower or you get an error, do Step 1 again.

### Step 4: Download the building blocks

```
npm ci
```

Wait until it finishes. It can take a few minutes the first time. Yellow `warn` lines are fine. Red `ERR!` lines are not: see [part 7](#7-when-something-goes-wrong).

### Step 5: Start the site

```
npm run dev
```

When you see `Local: http://localhost:5173/`, open <http://localhost:5173> in your browser. That's your own copy of the site, running on your computer. Nobody else can see it.

Leave the terminal open while you work. When you save a file, the page updates by itself. To stop, click the terminal and press **Ctrl + C** (on a Mac too).

### Step 6: Change something

In GitHub Desktop, click **Repository → Open in Visual Studio Code** (or open the folder in any text editor). The table in [part 1](#1-small-change-nothing-to-install) shows which file holds what. Save the file and check the page.

### Next time

1. In GitHub Desktop, click **Fetch origin**. If the button turns into **Pull origin**, click it. That gets any changes made on GitHub since last time.
2. Open the terminal (Step 3), run `npm ci`, then run `npm run dev`.

### Looking at another branch (like the redesign)

In GitHub Desktop, click **Current branch** at the top and pick one, for example `redesign`. Then run `npm ci` and `npm run dev` again, because branches can use different building blocks. Switch back to **main** the same way.

Your commits go to whichever branch is picked, and only **main** is live.

## 3. Put your change live

1. Optional, but it saves time: stop the site with **Ctrl + C** and run the same checks GitHub runs:

   ```
   npm test
   npm run lint
   npm run build
   ```

   If one of them ends with red `fail` or `error` lines, fix that first, because GitHub will stop at the same place. Yellow lint warnings are fine.

2. In GitHub Desktop, check that **Current branch** says **main**. Your changed files are listed on the left.
3. In the **Summary** box at the bottom left, write what you changed, for example `Add new event`. Click **Commit to main**.
4. Click **Push origin** at the top.
5. Watch the **Actions** tab on GitHub, like in [part 1, step 6](#1-small-change-nothing-to-install). A green check means it's live.

## 4. Undo a change

- **With GitHub Desktop:** open the **History** tab, right-click the change and click **Revert Changes in Commit**. Then click **Push origin**. That adds a new change that cancels the old one, and the site goes back in about a minute.
- **On GitHub's website:** open the file and click **History** to see the old version. Then edit the file (part 1) and put the old text back.

## 5. Run it on the Unraid server

This runs a private copy of the site on your home network. It doesn't touch the live site.

1. Open the Unraid web page and click the **>_** (terminal) icon at the top right.
2. Paste this whole line and press **Enter**:

   ```
   docker run --rm -it --pull always -p 4173:4173 node:22 bash -c "git clone https://github.com/prius707/ingame-observer.git /site && cd /site && npm ci && npm run build && npm run preview -- --host 0.0.0.0 --port 4173"
   ```

3. Wait for `Local: http://localhost:4173/`. Then, on any device at home, open the address you use for Unraid with `:4173` on the end, like `http://192.168.1.50:4173` or `http://tower.local:4173`.
4. To stop, go back to the terminal and press **Ctrl + C**. Nothing is left behind.

- **Another branch:** put `-b redesign` after `git clone`, so it starts `git clone -b redesign https://…`.
- **`port is already allocated`:** something else is using 4173. Change the first `4173` to `4174` and open `:4174` instead.

## 6. Set everything up from zero

You only need this if the GitHub or Cloudflare settings ever get wiped. Right now everything is set up.

**On GitHub** (repo page → **Settings**):

1. Keep the repo **Public**. Free GitHub accounts only publish public repos, so making it private takes ingame.observer offline. That's also why passwords and private notes never go in it.
2. **Pages → Build and deployment → Source:** pick **GitHub Actions**.
3. **Pages → Custom domain:** type `ingame.observer` and click **Save**.
4. To publish without changing anything, go to **Actions → Deploy to GitHub Pages → Run workflow**.

**On Cloudflare** (<https://dash.cloudflare.com> → **ingame.observer**):

1. **DNS → Records:** four `A` records named `@`, pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153` (GitHub's servers). Add a `CNAME` record named `www` pointing to `prius707.github.io`.
2. Set those records to **DNS only** (grey cloud) at first. Wait until GitHub's Pages settings say the domain check passed, then tick **Enforce HTTPS** there. That can take up to a day. Then switch the records to **Proxied** (orange cloud).
3. **SSL/TLS:** set the mode to **Full**. Don't use **Flexible**: it makes the page reload forever.
4. **Email → Email Routing:** turn it on and send `dj@ingame.observer` to your Gmail. Cloudflare adds the mail records itself.
5. The prius.observer redirect and the security headers are in [docs/cloudflare-headers.md](docs/cloudflare-headers.md).

## 7. When something goes wrong

| What you see | What to do |
| --- | --- |
| `'npm' is not recognized` or `command not found: npm` | Node.js isn't installed, or the terminal was opened before you installed it. Restart the computer and try again. Still broken? Install Node.js again. |
| PowerShell says `running scripts is disabled on this system` | Type `cmd` and press **Enter**, then run the command again. |
| `npm test` says `Unknown file extension ".ts"` | Node.js is too old. Install the **LTS** from <https://nodejs.org>. |
| `npm ci` hangs or fails on `ffmpeg` | A video tool failed to download. Run `npm ci --ignore-scripts` instead. The site doesn't need that tool. |
| `Port 5173 is in use` | That's fine. The site picks the next free port, so open the address it prints. |
| GitHub Desktop says **Newer commits on remote** | Someone (or an AI) changed GitHub since you last pulled. Click **Fetch origin**, then **Pull origin**, then **Push origin**. |
| A red ❌ on the Actions tab | Click it, then click the step with the red X. The last red lines say what broke, and the live site stays as it was until you fix it. |
| Green ✅, but the site still looks old | Do a hard refresh: **Ctrl + Shift + R** (Windows) or **Cmd + Shift + R** (Mac). A private window works too. If it still looks old, wait 2 minutes. |
| The whole site is down | Check <https://www.githubstatus.com> and <https://www.cloudflarestatus.com>. Then check that the repo is still **Public** and **Settings → Pages** still shows `ingame.observer`. |

For anything else, paste the red error text into Google. Someone has seen it before.

## Words, explained

- **Repo (repository):** the project folder on GitHub.
- **Branch:** a separate copy of the code to try things in. `main` is the live site. Other branches (like `redesign`) are drafts.
- **Commit:** a saved snapshot of your changes, with a note.
- **Push / pull:** send your commits to GitHub / get the newest ones from GitHub.
- **Terminal:** a window where you type commands.
- **Node.js and npm:** Node.js runs the site's tools. npm downloads the building blocks into a `node_modules` folder (never edit it or upload it).
- **localhost:** your own computer.
- **Build:** turning the code into the finished website, in the `dist` folder.
- **Actions:** GitHub's robot that checks, builds and publishes the site.
- **DNS:** the internet's phone book. It turns `ingame.observer` into a server address.

## Cheat sheet

Run these in a terminal, inside the `ingame-observer` folder.

| Command | What it does |
| --- | --- |
| `npm ci` | Download the building blocks (first time, and after pulling changes) |
| `npm run dev` | Run the site at <http://localhost:5173> (stop with **Ctrl + C**) |
| `npm test` | Run the tests |
| `npm run lint` | Look for mistakes in the code |
| `npm run build` | Build the finished site into `dist` (also checks the code) |
| `npm run preview` | Show the built site at <http://localhost:4173> |

**Terminal only (no GitHub Desktop):** you also need Git (<https://git-scm.com>). Get the code and start the site with:

```
git clone https://github.com/prius707/ingame-observer.git
cd ingame-observer
npm ci
npm run dev
```

Publish a change with:

```
git add -A
git commit -m "Say what you changed"
git push
```

- If `git commit` says `Please tell me who you are`, run `git config --global user.name "prius"` and `git config --global user.email "you@example.com"` with the email from your GitHub account, then commit again.
- If `git push` asks for a password, it wants a token, not your GitHub password. Install GitHub CLI (<https://cli.github.com>), run `gh auth login`, pick **GitHub.com**, **HTTPS** and **Login with a web browser**, answer **Yes** when it offers to set up Git, then push again.
