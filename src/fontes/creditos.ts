// Créditos e logins: limites do Claude (JSON que a sua statusline grava, opcional),
// limites do Codex (fim do registro mais novo de <pasta>/sessions, uma conta por
// pasta ~/.codex*) e avisos manuais com prazo (avisos.json). Não lê credencial
// nenhuma: do auth.json só olha se o arquivo existe.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import type { Coleta, DepsPainel } from '../tipos.js';
import { idadeArquivo, inicioDoDia, lerFim, lerJson, paraEpoch } from '../util.js';

export interface Limite { nome: string; pct: number; reset_em: number | null; dias?: number | null }

/** Dias de calendário até o reset (0 = hoje), como nos avisos com prazo. */
export function diasAte(resetEm: number | null, agora: number): number | null {
  return resetEm === null ? null : Math.max(0, Math.round((inicioDoDia(resetEm) - inicioDoDia(agora)) / 86400));
}

/** Sem uso há mais que isso (ou sem leitura de cota) = conta "parada": aparece, mas sem números. */
export const CONTA_PARADA_S = 7 * 86400;

/** Uma conta local. `janela_h` vai junto para a chave do alerta. */
export interface ContaCota { servico: 'Claude' | 'Codex'; conta: string; limites: (Limite & { janela_h?: number | null })[]; idade_s: number | null; plano: string | null; parada?: boolean; padrao?: boolean }

/** ".codex" → "padrão"; ".codex-trabalho" → "trabalho"; outra pasta → o nome dela. */
export function rotuloPastaCodex(pasta: string): string {
  const n = pasta.replace(/\/+$/, '').split('/').pop() || pasta;
  return n === '.codex' ? 'padrão' : n.replace(/^\.codex-/, '') || n;
}

export function lerLimitesClaude(j: Record<string, unknown> | null): Limite[] {
  if (!j) return [];
  const out: Limite[] = [];
  const lim = Array.isArray(j.limits) ? j.limits as { kind?: string; percent?: number; resets_at?: string; scope?: { model?: { display_name?: string } } | null }[] : [];
  for (const l of lim) {
    if (typeof l.percent !== 'number') continue;
    const modelo = l.scope?.model?.display_name;
    const nome = l.kind === 'weekly_all' ? 'Semana (todos)' : l.kind === 'weekly_scoped' ? `Semana · ${modelo ?? 'escopo'}` : l.kind === 'five_hour' || l.kind === 'session' ? '5 horas' : String(l.kind ?? 'limite');
    out.push({ nome, pct: Math.round(l.percent), reset_em: paraEpoch(l.resets_at) });
  }
  if (!out.length) {
    const sd = j.seven_day as { utilization?: number; resets_at?: string } | null;
    if (sd && typeof sd.utilization === 'number') out.push({ nome: 'Semana (todos)', pct: Math.round(sd.utilization), reset_em: paraEpoch(sd.resets_at) });
    const fh = j.five_hour as { utilization?: number; resets_at?: string } | null;
    if (fh && typeof fh.utilization === 'number') out.push({ nome: '5 horas', pct: Math.round(fh.utilization), reset_em: paraEpoch(fh.resets_at) });
  }
  return out;
}

/** Últimos .jsonl de sessão (ano/mês/dia), do mais novo para o mais velho, olhando até 3 dias. */
function sessoesCodex(raiz: string, max = 12): string[] {
  const dias: string[] = [];
  const subs = (p: string) => { try { return readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory() && /^\d+$/.test(e.name)).map((e) => join(p, e.name)).sort().reverse(); } catch { return []; } };
  for (const a of subs(raiz)) { for (const m of subs(a)) { for (const d of subs(m)) { dias.push(d); if (dias.length >= 3) break; } if (dias.length >= 3) break; } if (dias.length >= 3) break; }
  const out: { f: string; m: number }[] = [];
  for (const d of dias) {
    try { for (const f of readdirSync(d)) if (f.endsWith('.jsonl')) out.push({ f: join(d, f), m: statSync(join(d, f)).mtimeMs }); } catch { /* sem pasta */ }
  }
  return out.sort((a, b) => b.m - a.m).slice(0, max).map((x) => x.f);
}

/** Extrai o último objeto `"rate_limits":{…}` de um texto (chaves balanceadas). */
export function extrairRateLimits(texto: string): Record<string, unknown> | null {
  const i = texto.lastIndexOf('"rate_limits":{');
  if (i < 0) return null;
  let p = i + '"rate_limits":'.length, prof = 0, emStr = false;
  for (let k = p; k < texto.length; k++) {
    const c = texto[k];
    if (emStr) { if (c === '\\') k++; else if (c === '"') emStr = false; continue; }
    if (c === '"') emStr = true;
    else if (c === '{') prof++;
    else if (c === '}') { prof--; if (prof === 0) { try { return JSON.parse(texto.slice(p, k + 1)) as Record<string, unknown>; } catch { return null; } } }
  }
  return null;
}

export interface JanelaCodex { pct: number; reset_em: number | null; janela_h: number | null }
type JanelaBruta = { used_percent?: number; resets_at?: number; window_minutes?: number } | undefined;

/** Lê as duas janelas (primária e secundária). No plano Plus a primária é a de 5 h e a semana vem na secundária. */
export function lerCodex(raiz: string, agora: number): { pct: number; reset_em: number | null; janela_h: number | null; janelas: JanelaCodex[]; plano: string | null; idade_s: number | null } | null {
  // Sessão recém-aberta ainda não tem "rate_limits": segue para a anterior.
  for (const arq of sessoesCodex(raiz)) {
    const rl = extrairRateLimits(lerFim(arq, 96 * 1024) ?? '');
    const pri = rl?.primary as JanelaBruta;
    if (!pri || typeof pri.used_percent !== 'number') continue;
    const jan = (w: JanelaBruta): JanelaCodex[] => (w && typeof w.used_percent === 'number' ? [{ pct: Math.round(w.used_percent), reset_em: paraEpoch(w.resets_at), janela_h: w.window_minutes ? Math.round(w.window_minutes / 60) : null }] : []);
    const janelas = [...jan(pri), ...jan(rl?.secondary as JanelaBruta)].sort((x, y) => (y.janela_h ?? 0) - (x.janela_h ?? 0));
    return { pct: Math.round(pri.used_percent), reset_em: paraEpoch(pri.resets_at), janela_h: pri.window_minutes ? Math.round(pri.window_minutes / 60) : null, janelas, plano: typeof rl?.plan_type === 'string' ? rl.plan_type : null, idade_s: idadeArquivo(arq, agora) };
  }
  return null;
}

/** Nome da janela: 168 h = "Semana"; janela que já passou = "(zerou)" com 0 %. */
export function limitesCodex(janelas: JanelaCodex[], agora: number): ContaCota['limites'] {
  return janelas.map((j) => {
    const zerou = j.reset_em !== null && j.reset_em < agora;
    const nome = j.janela_h === 168 ? 'Semana' : j.janela_h ? `Janela de ${j.janela_h} h` : 'Janela';
    return { nome: nome + (zerou ? ' (zerou)' : ''), pct: zerou ? 0 : j.pct, reset_em: zerou ? null : j.reset_em, dias: zerou ? null : diasAte(j.reset_em, agora), janela_h: j.janela_h };
  });
}

/** Uma conta por pasta. Com login (auth.json) mas sem leitura ou sem uso há mais de 7 dias = "parada" (não some). */
export async function lerContasCodex(d: DepsPainel, pastas: string[], agora: number): Promise<ContaCota[]> {
  const contas: ContaCota[] = [];
  for (const ch of pastas) {
    const x = await d.cache.obter(`cred:codex:${ch}`, 60_000, () => lerCodex(join(ch, 'sessions'), agora));
    const conta = rotuloPastaCodex(ch);
    if (!x || (x.idade_s !== null && x.idade_s > CONTA_PARADA_S)) {
      if (existsSync(join(ch, 'auth.json'))) contas.push({ servico: 'Codex', conta, limites: [], idade_s: x?.idade_s ?? null, plano: x?.plano ?? null, parada: true });
      continue;
    }
    contas.push({ servico: 'Codex', conta, limites: limitesCodex(x.janelas, agora), idade_s: x.idade_s, plano: x.plano });
  }
  return contas;
}

export interface AvisoManual { titulo: string; ate: string | null; nivel: 'erro' | 'aviso' | 'info'; vencido: boolean; dias: number | null }

export function lerAvisos(j: unknown, agora: number): AvisoManual[] {
  const lista = Array.isArray(j) ? j : (j && typeof j === 'object' && Array.isArray((j as { avisos?: unknown[] }).avisos) ? (j as { avisos: unknown[] }).avisos : []);
  return (lista as Record<string, unknown>[]).filter((a) => a && typeof a.titulo === 'string').map((a) => {
    const ate = typeof a.ate === 'string' ? a.ate : null;
    const t = ate ? paraEpoch(/^\d{4}-\d{2}-\d{2}$/.test(ate) ? ate + 'T23:59:59' : ate) : null;
    const nivel = a.nivel === 'erro' || a.nivel === 'info' ? a.nivel : 'aviso';
    // Dias de calendário: em 09/11 um prazo de 11/11 faltam 2 dias (não 3).
    const dias = t !== null ? Math.round((inicioDoDia(t) - inicioDoDia(agora)) / 86400) : null;
    return { titulo: String(a.titulo), ate, nivel, vencido: t !== null && agora > t, dias };
  });
}

export async function coletarCreditos(d: DepsPainel): Promise<Coleta<{ claude: { limites: Limite[]; idade_s: number | null }; codex: ReturnType<typeof lerCodex>; contas: ContaCota[]; avisos: AvisoManual[] }>> {
  const agora = d.agora();
  const ausentes: string[] = [];
  const c = d.cfg.creditos;
  let limites: Limite[] = [], idade: number | null = null;
  if (c.limites_claude) {
    const cc = lerJson<Record<string, unknown>>(c.limites_claude);
    if (!cc) ausentes.push('limites do Claude');
    limites = lerLimitesClaude(cc); idade = idadeArquivo(c.limites_claude, agora);
  }
  const raiz = c.sessoes_codex;
  const codex = raiz ? await d.cache.obter('cred:codex', 60_000, () => lerCodex(raiz, agora)) : null;
  const contas = await lerContasCodex(d, c.codex_homes, agora);
  const padraoCodex = contas.find((conta) => conta.conta === 'padrão') ?? (contas.length === 1 ? contas[0] : undefined);
  if (padraoCodex) padraoCodex.padrao = true;
  if (codex && !contas.length) {
    contas.push({ servico: 'Codex', conta: 'padrão', limites: limitesCodex(codex.janelas, agora), idade_s: codex.idade_s, plano: codex.plano, padrao: true });
  }
  const fontesClaude = c.contas_claude.length ? c.contas_claude : c.limites_claude ? [{ nome: 'padrão', limites: c.limites_claude, padrao: true }] : [];
  for (const fonte of fontesClaude) {
    const cotas = fonte.limites === c.limites_claude ? limites : lerLimitesClaude(lerJson(fonte.limites));
    const idadeClaude = fonte.limites === c.limites_claude ? idade : idadeArquivo(fonte.limites, agora);
    contas.push({ servico: 'Claude', conta: fonte.nome, limites: cotas.map((l) => {
      if (l.reset_em !== null && l.reset_em <= agora) return { ...l, pct: 0, reset_em: null };
      return { ...l, dias: l.nome === '5 horas' ? null : diasAte(l.reset_em, agora) };
    }), idade_s: idadeClaude, plano: null, parada: !cotas.length || (idadeClaude !== null && idadeClaude > CONTA_PARADA_S), padrao: fonte.padrao || fontesClaude.length === 1 });
  }
  let avisos: AvisoManual[] = [];
  if (c.avisos) {
    const avj = lerJson(c.avisos);
    avisos = lerAvisos(avj, agora);
  }
  // Sem limites do Claude, sem Codex e sem avisos = nada para mostrar aqui.
  const vazio = !c.limites_claude && !codex && !contas.length && !avisos.length;
  return { dados: { claude: { limites, idade_s: idade }, codex, contas, avisos }, ausentes, naoConfigurado: vazio };
}
