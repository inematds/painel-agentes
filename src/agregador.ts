// Agregador do /api/painel: coleta cada grupo isolado (erro de um grupo vira
// `ok:false` naquele grupo, nunca 500), deriva "Esperando você" e aplica as
// regras de alerta. Custo por chamada: leituras de /proc, SQLite com LIMIT,
// fim de arquivos e comandos curtos com cache.
import { avaliarAlertas, type GruposColetados } from './alertas.js';
import { coletarBots } from './fontes/bots.js';
import { lerQuadros, type Quadros } from './fontes/quadros.js';
import { coletarCreditos } from './fontes/creditos.js';
import { coletarMaquina } from './fontes/maquina.js';
import { coletarProducao } from './fontes/producao.js';
import { coletarPublicacao } from './fontes/publicacao.js';
import { coletarSites } from './fontes/sites.js';
import { coletarPendencias, coletarTerminais } from './fontes/terminais.js';
import { coletarVagas, type DadosVagas } from './fontes/vagas.js';
import { marcarOcorrencias } from './ocorrencias.js';
import { join } from 'node:path';

import type { AlertaPainel, Coleta, DepsPainel, Grupo, NomeGrupo } from './tipos.js';

async function grupo<T>(d: DepsPainel, f: () => Promise<Coleta<T>> | Coleta<T>): Promise<Grupo<T>> {
  try {
    const r = await f();
    return { ok: true, gerado_em: d.agora(), dados: r.dados, ...(r.naoConfigurado ? { nao_configurado: true } : {}), ...(r.ausentes.length ? { ausentes: r.ausentes } : {}) };
  } catch (e) {
    return { ok: false, gerado_em: d.agora(), erro: (e as Error).message };
  }
}

/** `chave` é estável (id do evento, nunca texto com número que muda): as marcas Visto/Depois/Feito da tela usam ela.
 *  Quando o mesmo problema também vira alerta, a chave é a mesma e a tela mostra uma linha só. */
export interface ItemEsperando { chave: string; desde?: number; tipo: string; texto: string; nivel: 'erro' | 'aviso' | 'info'; grupo: NomeGrupo }

export function montarEsperando(g: GruposColetados, pendencias: { titulo: string }[] | null): ItemEsperando[] {
  const out: ItemEsperando[] = [];
  for (const b of g.bots.dados?.bots ?? []) for (const f of b.falhas_24h) out.push({ chave: `job-falhou:${b.nome}:${f.id}`, tipo: 'falha', nivel: 'erro', grupo: 'bots', texto: `${b.nome} #${f.id}${f.tarefa ? ' ' + f.tarefa : ''} falhou` });
  for (const r of g.producao.dados?.falhas ?? []) out.push({ chave: `rodada-falhou:${r.unidade}:${r.edicao ?? r.fim}`, tipo: 'falha', nivel: 'erro', grupo: 'producao', texto: `${r.unidade} falhou${r.motivo ? ': ' + r.motivo : ''}` });
  for (const r of g.producao.dados?.presas ?? []) out.push({ chave: `rodada-presa:${r.unidade}:${r.inicio}`, tipo: 'presa', nivel: 'erro', grupo: 'producao', texto: `${r.unidade} parada há ${r.aberta_min} min` });
  for (const e of g.producao.dados?.esperas ?? []) if (((e.estado === 'falhou' || e.estado === 'parado') && e.recente) || e.passou_teto) out.push({ chave: `espera:${e.chave}:${e.estado}`, tipo: 'espera', nivel: 'aviso', grupo: 'producao', texto: `Espera ${e.chave}: ${e.passou_teto ? 'passou do teto' : e.estado}` });
  for (const t of g.terminais.dados?.interrompidos ?? []) out.push({ chave: `terminal-interrompido:${t.session_id}`, tipo: 'terminal', nivel: 'aviso', grupo: 'terminais', texto: `Terminal interrompido em ${t.projeto}` });
  for (const a of g.creditos.dados?.avisos ?? []) out.push({ chave: `manual:${a.titulo}`, tipo: 'manual', nivel: a.vencido || a.nivel === 'erro' ? 'erro' : a.nivel === 'info' ? 'info' : 'aviso', grupo: 'creditos', texto: a.ate && /^\d{4}-\d{2}-\d{2}/.test(a.ate) ? `${a.titulo} até ${a.ate.slice(8, 10)}/${a.ate.slice(5, 7)}` : a.ate ? `${a.titulo} até ${a.ate}` : a.titulo });
  for (const p of pendencias ?? []) out.push({ chave: `pendencia:${p.titulo}`, tipo: 'pendencia', nivel: 'info', grupo: 'esperando', texto: p.titulo });
  return out;
}

/** Põe `desde` (início da ocorrência atual) em cada alerta e item. Leitura válida = grupo respondeu (ok). */
export function carimbarOcorrencias(arq: string, grupos: Record<string, Grupo<unknown> | undefined>, alertas: AlertaPainel[], itens: ItemEsperando[], agora: number): void {
  const todos: { chave: string; grupo: string; desde?: number }[] = [...alertas, ...itens];
  // Fonte configurada e ausente é estado normal no kit: não pode impedir que um problema resolvido se encerre.
  const ok = (nome: string) => grupos[nome]?.ok !== false;
  const desde = marcarOcorrencias(arq, todos.map((x) => ({ chave: x.chave, grupo: x.grupo })), ok, agora);
  for (const x of todos) x.desde = desde.get(x.chave);
}

/** O que a tela precisa saber da config (nada de caminho nem segredo). */
export interface TelaCfg { titulo: string; nome_falado: string; demo: boolean; chat: { bot: boolean; bot_nome: string; novo_terminal: boolean; raiz: string } }

export interface Painel {
  versao: string; gerado_em: number; ms: number;
  tela: TelaCfg;
  quadros?: Quadros;
  grupos: GruposColetados & { vagas: Grupo<DadosVagas>; esperando: Grupo<{ itens: ItemEsperando[] }> };
  alertas: AlertaPainel[];
}

const curto = (p: string) => p.replace(/^\/(home|Users)\/[^/]+/, '~');
export const telaCfg = (d: DepsPainel): TelaCfg => ({
  titulo: d.cfg.titulo, nome_falado: d.cfg.nome_falado, demo: !!d.demo,
  chat: { bot: !d.demo && !!d.conversa, bot_nome: d.cfg.chat.bot_nome, novo_terminal: !d.demo && !!d.assumir, raiz: curto(d.cfg.novo_terminal.raiz) },
});

export async function montarPainel(d: DepsPainel): Promise<Painel> {
  const t0 = Date.now();
  const [maquina, bots, producao, publicacao, creditos, sites, vagas, terminais] = await Promise.all([
    grupo(d, async () => ({ dados: await coletarMaquina(d), ausentes: [] })),
    grupo(d, () => coletarBots(d)),
    grupo(d, () => coletarProducao(d)),
    grupo(d, () => coletarPublicacao(d)),
    grupo(d, () => coletarCreditos(d)),
    grupo(d, () => coletarSites(d)),
    grupo(d, () => coletarVagas(d)),
    grupo(d, () => coletarTerminais(d)),
  ]);
  const g: GruposColetados = { maquina, bots, producao, publicacao, creditos, sites, terminais };
  const pend = coletarPendencias(d);
  const esperando = await grupo(d, () => {
    return { dados: { itens: montarEsperando(g, pend) }, ausentes: pend === null ? ['arquivo de pendências'] : [] };
  });
  const alertas = avaliarAlertas(g, d.agora(), { memoriaGb: d.cfg.maquina.memoria_min_gb, discoPct: d.cfg.maquina.disco_max_pct });
  // Início de cada ocorrência: Feito some da tela até o mesmo problema voltar. O modo demonstração não passa por aqui.
  try { carimbarOcorrencias(join(d.cfg.pasta_dados, 'ocorrencias.json'), { ...g, vagas, esperando }, alertas, esperando.dados?.itens ?? [], d.agora()); } catch { /* nunca derruba o painel */ }
  const quadros = lerQuadros(d.cfg.quadros ?? null);
  if (d.cfg.pendencias && pend) quadros.pendencias ??= {
    resumo: `${pend.length} pendências abertas`,
    linhas: pend.slice(0, 50).map(({ titulo }) => ({ rotulo: titulo, valor: 'Aberta' })),
  };
  const timers = producao.dados?.timers ?? [];
  if (timers.length) quadros.agendados ??= {
    resumo: `${timers.length} timers acompanhados`,
    linhas: timers.slice(0, 50).map((timer) => ({
      rotulo: timer.unidade,
      valor: timer.proxima ? new Date(timer.proxima * 1000).toLocaleString('pt-BR') : 'Sem próxima execução',
    })),
  };
  return { quadros, versao: d.versao, gerado_em: d.agora(), ms: Date.now() - t0, tela: telaCfg(d), grupos: { ...g, vagas, esperando }, alertas };
}
