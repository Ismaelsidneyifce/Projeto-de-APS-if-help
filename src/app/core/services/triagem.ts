import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { PrioridadeChamado } from '../modals/chamado';

export interface TipoParaTriagem {
  nome: string;
  descricao: string;
}

export interface TriagemEntrada {
  descricao: string;
  local: string;
  ambiente: string;
  tipos: TipoParaTriagem[];
}

export interface TriagemSugestao {
  tipoDemanda: string;
  prioridade: PrioridadeChamado;
  motivo: string;
}

@Injectable({
  providedIn: 'root',
})
export class TriagemService {
  private auth = inject(Auth);

  /**
   * Pede à função serverless (/api/triagem) uma sugestão de tipo de demanda e
   * prioridade para o relato. A chave da IA fica só no servidor.
   */
  async sugerir(entrada: TriagemEntrada): Promise<TriagemSugestao> {
    const usuario = this.auth.currentUser;
    if (!usuario) {
      throw new Error('Você precisa estar logado para usar a sugestão da IA.');
    }

    const token = await usuario.getIdToken();

    let resposta: Response;
    try {
      resposta = await fetch('/api/triagem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(entrada),
      });
    } catch {
      throw new Error('Não foi possível falar com o servidor. Verifique sua conexão.');
    }

    const dados = await resposta.json().catch(() => null);

    if (!resposta.ok) {
      throw new Error(dados?.erro ?? 'Não foi possível gerar a sugestão agora.');
    }

    // Sem o servidor de /api rodando, o dev server devolve o index.html.
    if (!dados?.tipoDemanda || !dados?.prioridade) {
      throw new Error('O servidor de sugestões não respondeu. Confira se ele está rodando.');
    }

    return dados as TriagemSugestao;
  }
}
