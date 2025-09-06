
export type ProcessoTipo = 'revisao' | 'acao' | 'correcao' | 'edicao' | 'debug';

export interface Etapa {
  id: string;
  ordem: number;
  tipo: ProcessoTipo;
  descricao: string;
  mencionamentos: string;
}

export interface Processo {
  id:string;
  ordem: number;
  descricao: string; // "nome" do processo
  etapas: Etapa[];
}

export interface Regra {
  id: string;
  ordem: number;
  descricao: string;
}

export interface Referencia {
  id: string;
  descricao: string;
}

export interface ChecklistItem {
  id: string;
  descricao: string;
  checked: boolean;
}

export interface Saida {
  estilo: string;
  instrucoes: string;
}

export interface PromptData {
  objetivo: string;
  processos: Processo[];
  regras: Regra[];
  referencias: Referencia[];
  saidas: Saida;
  checklist: ChecklistItem[];
  resultadoDesejado: string;
}
