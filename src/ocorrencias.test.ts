// Visto/Depois/Feito por chave fixa (ocorrências no servidor) e uma conta por pasta do Codex.
import { mkdirSync, mkdtempSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { carimbarOcorrencias, montarEsperando } from './agregador.js';
import { avaliarAlertas, type GruposColetados } from './alertas.js';
import { normalizarConfig, pastasCodex } from './config.js';
import { coletarCreditos } from './fontes/creditos.js';
import { AUSENCIA_S, marcarOcorrencias } from './ocorrencias.js';
import { depsTeste } from './teste-ajuda.test-util.js';
import type { AlertaPainel } from './tipos.js';

const AGORA = Math.floor(Date.now() / 1000);
const arq = () => join(mkdtempSync(join(tmpdir(), 'ocorr-')), 'sub', 'o.json');
const ok = () => true;

describe('ocorrências (Feito volta só quando o problema surge de novo)', () => {
  it('item presente mantém o desde; some por 15 min e volta = desde novo', () => {
    const f = arq();
    const k = [{ chave: 'servico:x', grupo: 'bots' }];
    expect(marcarOcorrencias(f, k, ok, 1000).get('servico:x')).toBe(1000);
    expect(marcarOcorrencias(f, k, ok, 1500).get('servico:x')).toBe(1000);
    marcarOcorrencias(f, [], ok, 1500 + AUSENCIA_S);
    expect(marcarOcorrencias(f, k, ok, 1600 + AUSENCIA_S).get('servico:x')).toBe(1600 + AUSENCIA_S);
  });

  it('ausência curta ou grupo sem leitura não encerra a ocorrência', () => {
    const f = arq();
    const k = [{ chave: 'disco:raiz', grupo: 'maquina' }];
    marcarOcorrencias(f, k, ok, 1000);
    marcarOcorrencias(f, [], ok, 1100);
    expect(marcarOcorrencias(f, k, ok, 1200).get('disco:raiz')).toBe(1000);
    marcarOcorrencias(f, [], () => false, 1200 + 3 * AUSENCIA_S);
    expect(marcarOcorrencias(f, k, ok, 1300 + 3 * AUSENCIA_S).get('disco:raiz')).toBe(1000);
  });

  it('grupo que respondeu (mesmo com fonte ausente) encerra; grupo que caiu não', () => {
    const f = arq();
    const al = (): AlertaPainel[] => [{ chave: 'servico:robo', nivel: 'erro', grupo: 'bots', texto: 'x' }];
    const a1 = al();
    carimbarOcorrencias(f, { bots: { ok: true, gerado_em: 0 } }, a1, [], 1000);
    expect(a1[0].desde).toBe(1000);
    carimbarOcorrencias(f, { bots: { ok: false, gerado_em: 0 } }, [], [], 1000 + 2 * AUSENCIA_S);
    const a2 = al();
    carimbarOcorrencias(f, { bots: { ok: true, gerado_em: 0 } }, a2, [], 1100 + 2 * AUSENCIA_S);
    expect(a2[0].desde).toBe(1000);
    carimbarOcorrencias(f, { bots: { ok: true, gerado_em: 0, ausentes: ['banco do robo'] } }, [], [], 1100 + 4 * AUSENCIA_S);
    const a3 = al();
    carimbarOcorrencias(f, { bots: { ok: true, gerado_em: 0 } }, a3, [], 1200 + 4 * AUSENCIA_S);
    expect(a3[0].desde).toBe(1200 + 4 * AUSENCIA_S);
  });

  it('todo item tem chave estável, igual à do alerta do mesmo problema', () => {
    const g = {
      bots: { ok: true, gerado_em: 0, dados: { bots: [{ nome: 'robo', jobs: {}, falhas_24h: [{ id: 7, tarefa: 't', fila: '', quando: AGORA - 60, erro: '' }] }], servicos: {} } },
      producao: { ok: true, gerado_em: 0, dados: { hoje: [], presas: [{ unidade: 'u', edicao: null, inicio: 5, aberta_min: 99 }], falhas: [], esperas: [], timers: [] } },
      terminais: { ok: true, gerado_em: 0, dados: { vivos: [], interrompidos: [{ session_id: 's1', projeto: 'p' }] } },
      creditos: { ok: true, gerado_em: 0, dados: { claude: { limites: [] }, codex: null, contas: [], avisos: [] } },
      maquina: { ok: true, gerado_em: 0 }, publicacao: { ok: true, gerado_em: 0 }, sites: { ok: true, gerado_em: 0 },
    } as unknown as GruposColetados;
    const itens = montarEsperando(g, [{ titulo: 'Olhar o backup' }]);
    expect(itens.map((i) => i.chave)).toEqual(['job-falhou:robo:7', 'rodada-presa:u:5', 'terminal-interrompido:s1', 'pendencia:Olhar o backup']);
    const chavesAlerta = new Set(avaliarAlertas(g, AGORA).map((a) => a.chave));
    for (const c of itens.slice(0, 3).map((i) => i.chave)) expect(chavesAlerta.has(c), c).toBe(true);
  });
});

/** Uma sessão do Codex com as duas janelas, gravada `idade` segundos atrás. */
function sessao(pasta: string, rl: Record<string, unknown>, idade = 60): void {
  const d = join(pasta, 'sessions', '2026', '11', '30');
  mkdirSync(d, { recursive: true });
  const f = join(d, 's.jsonl');
  writeFileSync(f, JSON.stringify({ payload: { rate_limits: rl } }) + '\n');
  utimesSync(f, AGORA - idade, AGORA - idade);
}

describe('contas do Codex (uma por pasta ~/.codex*)', () => {
  it('acha toda pasta ~/.codex* com login; sem nenhuma, cai em ~/.codex', () => {
    const h = mkdtempSync(join(tmpdir(), 'home-'));
    for (const n of ['.codex', '.codex-casa', '.codex-trabalho', '.codex-sem-login', '.codexx']) mkdirSync(join(h, n));
    for (const n of ['.codex', '.codex-casa', '.codex-trabalho', '.codexx']) writeFileSync(join(h, n, 'auth.json'), '{}');
    expect(pastasCodex(h).map((p) => p.split('/').pop())).toEqual(['.codex', '.codex-casa', '.codex-trabalho']);
    expect(normalizarConfig({}, h).creditos.codex_homes).toEqual(pastasCodex(h));
    const vazio = mkdtempSync(join(tmpdir(), 'home-'));
    expect(pastasCodex(vazio)).toEqual([join(vazio, '.codex')]);
  });

  it('config explícita vence a descoberta; sessoes_codex null desliga', () => {
    const h = mkdtempSync(join(tmpdir(), 'home-'));
    expect(normalizarConfig({ creditos: { codex_homes: ['~/contas/a', '~/contas/b'] } }, h).creditos.codex_homes).toEqual([join(h, 'contas/a'), join(h, 'contas/b')]);
    expect(normalizarConfig({ creditos: { sessoes_codex: '~/outra/sessions' } }, h).creditos.codex_homes).toEqual([join(h, '.codex'), join(h, 'outra')]);
    expect(normalizarConfig({ creditos: { sessoes_codex: null } }, h).creditos.codex_homes).toEqual([]);
    expect(normalizarConfig({ creditos: { codex_homes: null } }, h).creditos.codex_homes).toEqual([]);
  });

  it('config do exemplo (sessoes_codex = ~/.codex/sessions) ainda acha as outras contas', () => {
    const h = mkdtempSync(join(tmpdir(), 'home-'));
    for (const n of ['.codex', '.codex-trabalho']) { mkdirSync(join(h, n)); writeFileSync(join(h, n, 'auth.json'), '{}'); }
    expect(normalizarConfig({ creditos: { sessoes_codex: '~/.codex/sessions' } }, h).creditos.codex_homes).toEqual([join(h, '.codex'), join(h, '.codex-trabalho')]);
  });

  it('plano Plus: a semana vem da janela secundária; janela que passou mostra "(zerou)" com 0 %', async () => {
    const d = depsTeste({ creditos: { codex_homes: ['~/.codex'], avisos: null } }, { agora: () => AGORA });
    sessao(join(d.casa, '.codex'), { primary: { used_percent: 30, window_minutes: 300, resets_at: AGORA - 3600 }, secondary: { used_percent: 77, window_minutes: 10080, resets_at: AGORA + 86400 }, plan_type: 'plus' });
    const { dados } = await coletarCreditos(d);
    expect(dados.contas).toHaveLength(1);
    expect(dados.contas[0]).toMatchObject({ servico: 'Codex', conta: 'padrão', plano: 'plus' });
    expect(dados.contas[0].limites[0]).toMatchObject({ nome: 'Semana', pct: 77, reset_em: AGORA + 86400 });
    expect(dados.contas[0].limites[1]).toMatchObject({ nome: 'Janela de 5 h (zerou)', pct: 0, reset_em: null, dias: null });
  });

  it('conta com login mas sem leitura, ou sem uso há mais de 7 dias, aparece como parada; sem login, some', async () => {
    const d = depsTeste({ creditos: { codex_homes: ['~/.codex-a', '~/.codex-b', '~/.codex-c'], avisos: null } }, { agora: () => AGORA });
    for (const n of ['.codex-a', '.codex-b']) { mkdirSync(join(d.casa, n), { recursive: true }); writeFileSync(join(d.casa, n, 'auth.json'), '{}'); }
    sessao(join(d.casa, '.codex-b'), { primary: { used_percent: 10, window_minutes: 10080, resets_at: AGORA + 86400 } }, 8 * 86400);
    const { dados, naoConfigurado } = await coletarCreditos(d);
    expect(naoConfigurado).toBe(false);
    expect(dados.contas.map((k) => [k.conta, k.parada])).toEqual([['a', true], ['b', true]]);
    expect(dados.contas[1].limites).toEqual([]);
  });

  it('alerta de limite por conta e janela, com chave sem o texto "(zerou)"', async () => {
    const d = depsTeste({ creditos: { codex_homes: ['~/.codex'], avisos: null } }, { agora: () => AGORA });
    sessao(join(d.casa, '.codex'), { primary: { used_percent: 91, window_minutes: 300, resets_at: AGORA + 600 }, secondary: { used_percent: 40, window_minutes: 10080, resets_at: AGORA + 86400 } });
    const { dados } = await coletarCreditos(d);
    const g = { creditos: { ok: true, gerado_em: 0, dados } } as unknown as GruposColetados;
    expect(avaliarAlertas(g, AGORA).map((a) => a.chave)).toEqual(['limite-codex:padrão:5']);
  });
});

it('lê várias contas do Claude e mantém compatibilidade com o arquivo único', async () => {
  const d = depsTeste({ creditos: { codex_homes: [] } }, { agora: () => AGORA });
  const a = join(d.casa, 'a.json');
  const b = join(d.casa, 'b.json');
  writeFileSync(a, JSON.stringify({ five_hour: { utilization: 34 } }));
  writeFileSync(b, JSON.stringify({ seven_day: { utilization: 61 } }));
  const creditos = { codex_homes: [], limites_claude: a };
  d.cfg = normalizarConfig({ creditos }, d.casa);
  expect((await coletarCreditos(d)).dados.contas).toMatchObject([
    { servico: 'Claude', conta: 'padrão', padrao: true, limites: [{ pct: 34 }] },
  ]);
  d.cfg = normalizarConfig({ creditos: { ...creditos, contas_claude: [
    { nome: 'Pessoal', limites: a, padrao: true },
    { nome: 'Trabalho', limites: b },
  ] } }, d.casa);
  expect((await coletarCreditos(d)).dados.contas).toMatchObject([
    { conta: 'Pessoal', padrao: true, limites: [{ pct: 34 }] },
    { conta: 'Trabalho', padrao: false, limites: [{ pct: 61 }] },
  ]);
});
