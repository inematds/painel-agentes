# Changelog — painel-agentes

## 2.0.0 — 09/12/2026

- Jarvis com Lista, Ícones e Gráficos é a tela principal. A raiz e os favoritos em `/painel` levam a `/jarvis`.
- Créditos de uma ou várias contas de Claude e Codex, com horário de renovação, destaque da conta padrão e leitura antiga sinalizada.
- Pendências e agendamentos aparecem com as fontes existentes. Quadros opcionais de relatórios, zelador, vigias, EngineBridge e motores aceitam resumos locais.
- Organizar, Conversar e ajuste de vagas disponíveis no Jarvis. Novas capturas da demonstração de uma conta e da demonstração com várias contas.

## 1.1.1 — 01/12/2026

- Contas do Codex: `sessoes_codex` explícito (como no exemplo) não desliga mais a descoberta; a pasta dele entra junto com as achadas. `codex_homes` saiu do exemplo (fica no README).
- Ocorrências: grupo que respondeu encerra o problema sumido mesmo com fonte ausente (antes, um Feito podia esconder um problema que voltou).
- Detalhe do item no Jarvis mostra "aparece desde".

## 1.1.0 — 01/12/2026

- **Esperando você (Jarvis): Visto / Depois / Feito.** Visto deixa o item na lista, apagado, e ele para de contar como aberto (não pinta de vermelho). Depois esconde por 3 h. Feito tira da lista até o problema aparecer de novo.
- Marcas pela **chave fixa** de cada item (id do evento), não mais pelo texto. Item e alerta do mesmo problema viram uma linha só.
- O servidor guarda desde quando cada problema existe (`ocorrencias.json` na `pasta_dados`). Some por 15 min numa leitura válida e volta = problema novo; a marca antiga deixa de valer. Grupo que não respondeu não conta como sumiço.
- **Contas do Codex:** um cartão por pasta `~/.codex` / `~/.codex-<nome>` com login (nova chave `creditos.codex_homes`; a config explícita vence a descoberta). Lê as duas janelas (no plano Plus a semana vem na secundária): "Semana", "Janela de N h", e "(zerou)" com 0 % quando o reset já passou. Conta com login sem leitura ou sem uso há mais de 7 dias aparece como "parada".
- Alerta de limite do Codex por conta e janela. O campo `codex` (leitura única) continua para quem já usa.
- CSS da versão Jarvis foi para `src/tela/jarvis-estilo.ts`.

## 1.0.0 — 10/11/2026

- Primeira versão pública.
