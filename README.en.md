# painel-agentes

[![painel-agentes](guia/assets/banner-en.jpg)](https://inematds.github.io/painel-agentes/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## What it is

painel-agentes is a page that runs on your computer and shows, all on one screen, what all your AI agents are doing: open Claude Code sessions (and whether you or a bot opened them), bots, publishing queues, subscription limits, and whether your websites are up. It is for people who leave several agents working and lose track of where each one is. You can rearrange the panels as you like and, if you want, chat with a bot or terminal right there. It requires Node 20+ and Linux; for a quick look, demo mode does not read any of your data.

## 📖 User guide

Complete guide (landing page + walkthrough, with screenshots): **https://inematds.github.io/painel-agentes/guia/en/**

Simple Python version (one file): [jarvis-painel](https://inematds.github.io/jarvis-painel/guia/).

The dashboard interface is in Portuguese.

## In detail

A monitoring dashboard for people who leave **AI agents working on a machine**
(Claude Code, Codex, bots, systemd timers). All on one screen: machine health,
bots, automated runs, publishing queues, subscription limits, websites, heavy
work slots, and **all Claude Code sessions currently open**, including who opened
each one (👤 you or 🤖 an agent).

Node 22 + TypeScript, no framework, no client-side build, no database of its own. It only reads
what is already on the machine. Inspired by the INEMA dashboard.

## Who it’s for

- People running several agents/bots on their own machine or a VPS who want to see at a glance
  what is running, what failed, and what is waiting for them.
- People who want a TV/monitor in the corner showing the status of everything, with voice alerts
  only for new alerts.

## What appears on screen

Jarvis is the main screen. The old `/painel` shortcut opens `/jarvis`.

| Panel | What it shows | Source |
|---|---|---|
| Esperando você (Waiting for you) | failures, stuck runs, waits past their limit, interrupted terminals, deadline alerts, your pending items (in Jarvis each item has **Visto / Depois / Feito**: seen / later / done) | combines the other groups + pending-items file |
| Máquina (Machine) | memory (and disk cache), disk, load, reboots, GPU out of memory | `/proc`, `statfs`, `journalctl` |
| Bots (Bots) | systemd services and, for each SQLite database, running / queued / failures in the last 24 h | `systemctl --user`, config databases (read-only) |
| Produção (Production) | today's runs, stuck runs (> 90 min), failures, long waits, upcoming timers | `rodadas.jsonl`, waits file, `systemctl --user list-timers` |
| Publicação (Publishing) | today's and this week's sends by channel and **queues item by item** | JSONL history + config queues |
| Créditos e logins (Credits and logins) | % of Claude limits, **one card per Codex account** (week and 5 h window; an account unused for 7 days shows as "parada", stopped) and manual deadline alerts | your statusline JSON, `~/.codex*` folders, `avisos.json` |
| Sites (Sites) | whether each site responded and how long it took (1 GET every 5 min, only while the dashboard is open) | config list |
| Vagas (Slots) | how many heavy jobs can run at once per class (gpu, render…) and what is occupying them | slots file + status command (optional) |
| Terminais (Terminals) | active and interrupted Claude Code sessions: project, model, context, last activity | `~/.claude/sessions` + `~/.claude/projects` |

- **List / Icons / Charts**: three ways to view production, publishing, and terminals.
- **Queues**: each item has a single status — `pendente`, `publicando`, `feito`, `erro`,
  `retirado` — regardless of whether your queue uses `status`, `estado`, `queued`, `done`…
  An empty or corrupted queue file becomes a red alert (a sign that the process consuming
  the queue has stopped).
- **Session**: click a session to see the **Dados (Data)** tab (who opened it, parent
  processes, model, context, cost), the **Conteúdo (Content)** tab (the conversation,
  read-only, with secrets masked), and the **Terminal (Terminal)** tab (live screen and typing:
  only when Assumir (Take over) is enabled and for sessions open in the dashboard's tmux).
- **Organizar (Organize)**: rearrange the panels (tap one, then another them).
  The layout is saved in your browser (`jarvis.quadros`).
- **Conversar (Chat)** (side drawer, off by default): talk to one of your bots over HTTP or
  to a session open in the dashboard's tmux, and open a **Novo terminal (New terminal)**.
- **Voice**: when voice is enabled, the browser speaks only alerts that appear afterward.

**Jarvis (`/jarvis`)** — the same data in a HUD-style view: animated core, a short description
for each system, timer schedule, spoken "Good morning, <name>" (the name comes from the config),
and keyboard shortcuts (1 Good morning · 2 Status · 3 What's waiting · 4 Focus mode · 5 Switch view).

In the Jarvis **Esperando você** list each item has three buttons (stored only in your browser):

- **Visto** (seen): stays in the list, dimmed, and no longer counts as open (no red).
- **Depois** (later): hidden for 3 h, then back.
- **Feito** (done): leaves the list and only comes back if the problem shows up again. The panel
  records when each problem started (`ocorrencias.json` in the data folder); if it disappears
  for 15 min and returns, it counts as a new problem and the old mark no longer applies.

## How much it costs

The guide and the dashboard are free, and looking at the screen does not use any AI. You need a computer or VPS running Linux and, to follow agents, the AI subscription you already use. AI is only used if you send a message to an agent or bot. Check the price on the official site.

- **🧠 AI:** The dashboard does not call AI on its own. If you turn on Take control and write to an agent, the reply uses your plan's limit, just like in the terminal.
- **⚙️ Software, no AI:** The screen, the alerts, the queues, the reading of sessions and limits, and the site checks all run on your machine, without using any AI.
- **🔌 External service:** No paid API is required. Talking to a bot of yours is optional and comes turned off: if the bot uses a paid service, it may charge per use.

## What’s in the kit

This kit helps you keep track, on one screen, of what your AI agents are doing and quickly see what failed or is waiting for you. Here’s what you get:

**What the dashboard does**

- **[Jarvis screen](src/tela/jarvis.ts)**: shows your systems as a list, icons or charts, lets you move the panels around and reads new alerts aloud through the browser.
- **[Waiting for you](src/alertas.ts)**: gathers failures, notices with deadlines and pending items into one list; you mark each item as Seen, Later or Done.
- **[Claude Code sessions](src/fontes/sessoes.ts)**: lists open and interrupted sessions, tells you whether you or an agent opened them and shows the conversation.
- **[Bots, runs and queues](src/fontes)**: shows what the bots are running, what failed, the scheduled tasks and each item in the publishing queues.
- **[Subscription limits](src/fontes/creditos.ts)**: shows how much each Claude and Codex account has used and when it renews, based on local files.
- **[Machine, slots and sites](src/fontes)**: shows memory, disk and load, how many heavy jobs fit at the same time and whether each site responded.
- **[Talk and take over](src/fontes/assumir.ts)**: sends messages to one of your bots or to a terminal opened from the dashboard; it comes turned off, and you decide whether to turn it on.

**What comes with it**

- **[Demo mode](src/demo.ts)**: opens the dashboard with made-up data, with no password and without reading any of your data, so you can get to know the screen before setting it up.
- **[Sample configuration](painel.config.exemplo.json)**: gives you a ready-made template to copy, change the paths and delete the panels you don't use.
- **[Password and login](src/auth)**: creates the dashboard password, stores only a scrambled version of it and locks you out for 15 minutes after 5 wrong attempts.
- **[Automated tests](src/painel.test.ts)**: check login, queues, alerts, sessions, demo mode and screens, useful for anyone who wants to change the code.

## Installation

```bash
git clone https://github.com/inematds/painel-agentes
cd painel-agentes
npm ci && npm run build
cp painel.config.exemplo.json painel.config.json   # edit the paths (or remove anything you don't use)
npm run senha                                       # set the password (only the hash is stored on disk)
npm start                                           # http://127.0.0.1:3143/jarvis
```

Requirements: Node 20+ (tested on 22), Linux (machine data comes from `/proc`).
`better-sqlite3` is **optional**: if it is not installed (or does not compile), the Bots panel only shows
services.

To keep it running automatically, a user systemd service is enough:

```ini
# ~/.config/systemd/user/painel-agentes.service
[Service]
WorkingDirectory=%h/painel-agentes
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure
[Install]
WantedBy=default.target
```

## Demo mode

```bash
npm run build && npm run demo        # = PAINEL_DEMO=1 node dist/index.js
```

Plausible **invented** data across all 9 groups (queues with items in every status, 6
example sessions with 👤 and 🤖, alerts, credits, sites, slots). It does not read any files,
run any commands, or access the network. **No login**, so it only responds on
`127.0.0.1` (binding externally is rejected) and all writes return 403. Useful for screenshots,
video recording, and previewing the screen before configuration.

Run `npm run demo:uma` for one account or `npm run demo` for several.

## Configuration (`painel.config.json`)

Every key is optional. Without the key, the panel shows **"not configured"** — never an error.
A configured file that does not exist appears as "no data". `~` means your home folder.
To use another path: `PAINEL_CONFIG=/path/config.json`.

| Key | What it is | Default |
|---|---|---|
| `titulo` | name at the top: "Painel <titulo>" | `de agentes` |
| `nome_falado` | what Jarvis calls you | `você` |
| `porta`, `bind` | where to listen (also `PAINEL_PORT`, `PAINEL_BIND`) | `3143`, `127.0.0.1` |
| `pasta_dados` | password (hash), login sessions, and logs | `~/.config/painel-agentes` |
| `maquina.memoria_min_gb` / `disco_max_pct` / `gpu` | alert limits; `gpu:false` disables kernel reading | `1` / `90` / `true` |
| `servicos` | user systemd units to monitor | `[]` |
| `bots` | list of `{nome, banco, tabela}`: SQLite opened read-only; only `id` and `status` are required (`tarefa`, `fila`, `erro`, `resultado`, `criado_em`, `terminado_em` are used if present) | `[]` |
| `producao.rodadas` | JSONL with `{ts, unidade, fase: inicio\|fim, resultado, motivo, dur_s}` | — |
| `producao.esperas` | JSON `{chave: {estado, desde, teto_h}}` for long-running jobs | — |
| `producao.timers` / `timers_ignorar` | shows `systemctl --user list-timers` / regex for timers to hide | `false` / — |
| `publicacao.historico` | JSONL of sends `{data, canal, titulo, url, video_id}` | — |
| `publicacao.filas` | list of `{chave, nome, arquivo, formato: json\|txt\|esperas, quem}` (`quem` = who consumes the queue, for human reading only) | `[]` |
| `creditos.limites_claude` | JSON written by your statusline with `rate_limits` | — |
| `creditos.contas_claude` | each profile can supply its own quota file; `padrao` marks the default | — |
| `quadros` | optional JSON file with integration summaries | — |
| `creditos.sessoes_codex` | Codex sessions folder (single reading, used when there are no accounts; `null` turns Codex off) | `~/.codex/sessions` |
| `creditos.codex_homes` | one folder per Codex account, each with `sessions/` (one card per account) | every `~/.codex` and `~/.codex-<name>` with `auth.json` |
| `creditos.avisos` | list `[{titulo, ate: "AAAA-MM-DD", nivel: aviso\|erro\|info}]` | `~/.config/painel-agentes/avisos.json` |
| `sites` | URLs to check | `[]` |
| `vagas.arquivo` | `{"gpu": 1, "_teto": {"gpu": 2}}` | — |
| `vagas.status_comando` | command that prints status as JSON (list of arguments) | — |
| `vagas.mudar_comando` | command called as `<cmd> <classe> <n>` by the − / + buttons | — (read-only) |
| `vagas.internas` | internal concurrency of each bot, for display only | `{}` |
| `terminais.sessoes_claude` / `projetos_claude` | where Claude Code stores sessions and conversations | `~/.claude/sessions` / `~/.claude/projects` |
| `terminais.retratos` | folder with `<id>.json` written by your statusline (model, context, cost) | — |
| `terminais.comando` | alternative: a command of your own that lists sessions as JSON | — |
| `terminais.unidades` | friendly name per unit: `{"robo.service": "robô diário"}` | `{}` |
| `assumir.tmux_servidor` | Assumir tmux server (`tmux -L <nome>`) | `painel` |
| `novo_terminal.raiz` / `lancador` | where "Novo terminal" can open and what it runs | `~/projetos` / `claude` |
| `chat.bot.nome` / `url` | bot in the Conversar drawer: `POST {texto}` → `{respostas: [...]}` | `Bot` / — (off) |
| `pendencias` | Markdown whose `- **title**` and `### title` entries (before `## Resolvidas`) become items | — |

The complete example is in [`painel.config.exemplo.json`](painel.config.exemplo.json).

The existing `creditos.limites_claude` still works for a single account. For multiple accounts, use `creditos.contas_claude` entries with `nome` (label), `limites` (status-line JSON path), and `padrao: true` for the default.

Optional integrations read a local JSON file through `quadros`. Entries use `resumo` and `linhas` containing `rotulo` and `valor`. See the [Portuguese README](README.md) for the supported card keys.

## Security

- **Loopback by default.** Runs on `127.0.0.1`. To open it on the network, set `bind: "0.0.0.0"` —
  then **a password is required**: without a password, the dashboard rejects the bind and stays
  on loopback.
- **Password**: `npm run senha` stores only the scrypt hash (file mode 600). Session in an HttpOnly
  + SameSite cookie, device remembered for 365 rolling days, 5 errors per IP = 15 min
  blocked, "Log out of all devices". Every POST requires the `X-Painel: 1` header and the
  same origin (CSRF).
- **Read-only**: the dashboard does not call a model or API; databases are opened `readonly`; secrets
  found in conversations and terminals (`sk-…` keys, GitHub tokens, JWTs, `senha=`…) are
  masked before being sent.
- **Assumir and Novo terminal: off by default** (`PAINEL_ASSUMIR=1` enables them).
  ⚠️ **Risk**: Assumir **types in the agent's terminal**. If Claude is running there without asking
  for permission, anyone who accesses the dashboard controls the machine. It only works in sessions
  opened in the dashboard's tmux (`tmux -L painel new -s nome claude`); "Novo terminal" only opens
  inside the configured root, and every submission is written to `<pasta_dados>/assumir.log` (only
  the beginning, with secrets masked).
- **Bot chat: off by default** (`PAINEL_CHAT=1` **and** `chat.bot.url`).
  ⚠️ Same risk: the text goes directly to your bot.
- Recommendation: when Assumir or Chat is enabled, use it **only on a local network or VPN**;
  never expose it directly to the internet. Optional login through Cloudflare Access
  (`PAINEL_CF_ACCESS_AUD`, `PAINEL_CF_ACCESS_TEAM`, `PAINEL_EMAILS`) if you publish the
  dashboard through a tunnel.

## The process, from start to finish

Legend: 🧠 you · ⚙️ script/service · 🤖 agent

1. 🧠 **Install** — `npm ci && npm run build`.
2. 🧠 **Preview the screen** — run `npm run demo` and open `http://127.0.0.1:3143/jarvis`.
3. 🧠 **Configure** — `cp painel.config.exemplo.json painel.config.json`; remove what you don't use and set the paths.
4. 🧠 **Set the password** — `npm run senha` (or `npm run senha -- --gerar`).
5. ⚙️ **Start** — `npm start` (or the systemd service above).
6. 🤖 **Agents work** — your timers, bots, and Claude Code sessions write to the runs, queues, and waits files; Claude Code stores sessions in `~/.claude`.
7. ⚙️ **The dashboard reads** — every 15 s, the screen requests `/api/painel`; collection is cached for 5 s and never writes anything.
8. ⚙️ **Alerts** — rules flag what needs attention; voice speaks only new alerts.
9. 🧠 **Take action** — open a panel, see the full failure, the session conversation, or change slots (if `mudar_comando` is configured).
10. 🧠 **(Optional) Take over / Chat** — `PAINEL_ASSUMIR=1` and/or `PAINEL_CHAT=1`, only on a trusted network.

## Development

```bash
npm test                 # vitest (65 tests, including demo mode and empty config)
npx tsc --noEmit
```

Screen rule: the client-side JS lives inside `String.raw` in `src/tela/*.ts` — **no
backticks or `${` inside it**, concatenation only (ES5). The tests check this.

## License

MIT © INEMA
