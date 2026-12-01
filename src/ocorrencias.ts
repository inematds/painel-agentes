// Ocorrências dos itens de "Esperando você" e dos alertas: cada um tem chave
// estável, e aqui o servidor guarda desde quando a ocorrência atual existe.
// Um item só "acaba" quando uma leitura válida do seu grupo não o vê por
// AUSENCIA_S seguidos; se voltar depois disso, ganha um `desde` novo e a marca
// Feito/Visto do navegador (anterior a ele) deixa de valer.
// Painel fechado ou fonte sem leitura não conta como ausência: nada é apagado.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const AUSENCIA_S = 15 * 60;

interface Registro { desde: number; visto: number; grupo: string }
type Estado = Record<string, Registro>;

function ler(arq: string): Estado {
  try { const j = JSON.parse(readFileSync(arq, 'utf8')); return j && typeof j === 'object' && !Array.isArray(j) ? j as Estado : {}; } catch { return {}; }
}

/** Atualiza o registro e devolve chave → desde (epoch s) para os itens presentes agora. */
export function marcarOcorrencias(arq: string, presentes: { chave: string; grupo: string }[], grupoOk: (g: string) => boolean, agora: number): Map<string, number> {
  const est = ler(arq);
  let mudou = false;
  const out = new Map<string, number>();
  for (const p of presentes) {
    const r = est[p.chave];
    if (r) { r.visto = agora; r.grupo = p.grupo; } else est[p.chave] = { desde: agora, visto: agora, grupo: p.grupo };
    mudou = true;
    out.set(p.chave, est[p.chave].desde);
  }
  for (const [k, r] of Object.entries(est)) {
    if (out.has(k)) continue;
    if (grupoOk(r.grupo) && agora - r.visto >= AUSENCIA_S) { delete est[k]; mudou = true; }
  }
  if (mudou) {
    try { mkdirSync(dirname(arq), { recursive: true }); writeFileSync(arq + '.tmp', JSON.stringify(est)); renameSync(arq + '.tmp', arq); } catch { /* sem gravar, o painel segue */ }
  }
  return out;
}
