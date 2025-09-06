# **App Name**: PromptMaker

## Core Features:

- Criação Dinâmica de JSON: Permitir que os usuários criem dinamicamente estruturas JSON com campos para objetivos, processos, regras, referências, saídas, checklists e resultados desejados usando uma interface amigável.
- Construtor de Processos Hierárquicos: Permitir que os usuários definam processos e etapas aninhadas dentro desses processos, incluindo campos para ordem, descrição da revisão, instruções detalhadas, menções e resultados esperados. O recurso pode reordenar os processos automaticamente após as edições.
- Sistema de Gerenciamento de Regras: Implementar um sistema para adicionar, editar e gerenciar regras com descrições. Incluir a ordenação para aplicação e exibição de regras.
- Importar e Exportar JSON: Fornecer funcionalidade para importar arquivos JSON existentes para edição e exportar estruturas JSON criadas como arquivos, além de uma opção 'copiar' para colocar o JSON na área de transferência do sistema.
- Histórico de Cache: Salvar automaticamente todas as edições e versões em um cache local para manter um histórico de alterações, incluindo a exclusão manual de versões únicas e a limpeza completa dos caches.
- Gerar Texto: Gerar saída textual (Markdown) consistente com os estilos de saída definidos e usando os dados disponíveis dentro da estrutura de dados, incorporando etapas, regras aplicadas e configurações.
- Pré-visualização JSON e PDF: Permitir que os usuários visualizem o JSON formatado e uma representação em estilo PDF em um diálogo antes de copiar ou exportar.

## Style Guidelines:

- Cor primária: Preto (#000000) para simular a interface de linha de comando (CMD).
- Cor de fundo: Branco (#FFFFFF) para alto contraste e legibilidade, semelhante ao CMD.
- Fonte do corpo e cabeçalho: 'Consolas' ou 'Courier New', fontes monoespaçadas para replicar a aparência do CMD.
- Usar ícones simples e minimalistas em estilo de linha para representar diferentes ações (adicionar, editar, excluir, importar, exportar).
- Implementar um layout claro e hierárquico para refletir a estrutura dos dados JSON que estão sendo editados. Usar abas ou seções expansíveis para gerenciar diferentes segmentos como objetivo, processos, regras, etc.
- Usar animações sutis, como efeitos de fade in/out e deslizamento, para aprimorar a interação do usuário (por exemplo, ao adicionar ou remover elementos ou abrir/fechar seções).