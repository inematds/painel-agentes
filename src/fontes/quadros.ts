// Extensões opcionais publicam somente resumos próprios para exibição.
import { lerJson } from '../util.js';

export const QUADROS = {
  relatorios: 'Relatórios da manhã',
  zelador: 'Zelador',
  vigias: 'Vigias',
  enginebridge: 'EngineBridge',
  motores: 'Motores e níveis',
  agendados: 'Agendados',
  pendencias: 'Pendências',
} as const;

export type Quadro = { resumo: string; linhas: { rotulo: string; valor: string }[] };
export type Quadros = Partial<Record<keyof typeof QUADROS, Quadro>>;

export function lerQuadros(arquivo: string | null): Quadros {
  const dados = arquivo ? lerJson<Quadros>(arquivo) : null;
  const quadros: Quadros = {};
  for (const chave of Object.keys(QUADROS) as (keyof typeof QUADROS)[]) {
    const d = dados?.[chave];
    if (typeof d?.resumo !== 'string' || !Array.isArray(d.linhas)) continue;
    quadros[chave] = {
      resumo: d.resumo.slice(0, 400),
      linhas: d.linhas.filter((l) => typeof l?.rotulo === 'string' && typeof l.valor === 'string')
        .slice(0, 50).map(({ rotulo, valor }) => ({ rotulo: rotulo.slice(0, 160), valor: valor.slice(0, 400) })),
    };
  }
  return quadros;
}
