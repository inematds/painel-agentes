// Versão JARVIS do painel: JS do cliente válido, sem interpolação perdida, e a rota /jarvis.
import { describe, expect, it } from 'vitest';

import { painelDemo } from './demo.js';
import { normalizarConfig } from './config.js';
import { JARVIS_JS, paginaJarvis } from './tela/jarvis.js';
import { paginaPainel, PAINEL_JS } from './tela/pagina.js';
import { abrirDemo } from './teste-ajuda.test-util.js';

describe('tela JARVIS', () => {
  it('o JS do cliente compila e não tem crase nem ${ sobrando', () => {
    for (const js of [JARVIS_JS, PAINEL_JS]) {
      expect(() => new Function(js)).not.toThrow();
      expect(js).not.toContain('`');
      expect(js).not.toContain('${');
    }
  });

  it('a página lê /api/painel, abre direto no Jarvis e protege o Assumir (com X-Painel)', () => {
    const h = paginaJarvis();
    expect(h).toContain("fetch('/api/painel'");
    expect(h).not.toContain('href="/painel"');
    expect(JARVIS_JS).toContain("chatPost('/api/vagas'");
    expect(JARVIS_JS).toMatch(/fetch\('\/api\/painel\/terminal\/enviar',\{method:'POST'[^}]*'X-Painel':'1'/);
  });

  it('"Esperando você" tem Visto, Depois e Feito pela chave fixa do item (marcas antigas por texto são descartadas)', () => {
    for (const b of ["'visto','Visto'", "'depois','Depois'", "'feito','Feito'"]) expect(JARVIS_JS).toContain(b);
    expect(JARVIS_JS).toContain('function idAlerta(a){return a.chave||');
    expect(JARVIS_JS).toContain('DEPOIS_H=3');
    expect(JARVIS_JS).not.toContain("'aprovado'");
    expect(JARVIS_JS).toContain('function sistemas(){var al=alertasAbertos();');
  });

  it('o nome falado vem da API (padrão "você"), não do código', () => {
    expect(JARVIS_JS).toContain("var NOME='você'");
    expect(JARVIS_JS).toContain('NOME=D.tela.nome_falado');
  });

  it('título da config vai escapado para o HTML', () => {
    expect(paginaJarvis('<x>')).toContain('JARVIS · &lt;X&gt;');
    expect(paginaPainel('Casa & Cia')).toContain('Painel <i>Casa &amp; Cia</i>');
  });

  it('GET /jarvis responde a tela (modo demonstração)', async () => {
    const { base, fechar } = await abrirDemo();
    const legado = await fetch(`${base}/painel?modo=icones`, { redirect: 'manual' });
    const r = await fetch(`${base}/jarvis`);
    const t = await r.text();
    await fechar();
    expect(legado.status).toBe(303);
    expect(legado.headers.get('location')).toBe('/jarvis?modo=icones');
    expect(r.status).toBe(200);
    expect(t).toContain('JARVIS · DE AGENTES');
  });

  it('demonstra uma conta ou várias sem misturar seus dados', () => {
    const cfg = normalizarConfig({ creditos: { codex_homes: [] } });
    const uma = painelDemo(1_800_000_000, 't', cfg, true);
    const varias = painelDemo(1_800_000_000, 't', cfg);
    expect(uma.grupos.creditos.dados?.contas.map((k) => k.servico)).toEqual(['Claude']);
    expect(varias.grupos.creditos.dados?.contas.map((k) => k.servico)).toEqual(['Claude', 'Codex', 'Codex']);
    expect(uma.quadros?.enginebridge?.linhas).toHaveLength(1);
    expect(varias.quadros?.enginebridge?.linhas).toHaveLength(2);
  });
});
