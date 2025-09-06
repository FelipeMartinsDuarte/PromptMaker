
'use client';

import type { PromptData, Processo, Etapa } from '@/types/prompt';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ClipboardCopy, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function generateMarkdown(data: PromptData): string {
    let md = `# Objetivo\n${data.objetivo || 'Não definido'}\n\n`;

    if (data.processos && data.processos.length > 0) {
        md += `## Processos\n`;
        data.processos.forEach(p => {
            md += `### ${p.ordem}. Processo: ${p.descricao}\n`;
            if (p.etapas && p.etapas.length > 0) {
                p.etapas.forEach(e => {
                    md += `#### Etapa ${p.ordem}.${e.ordem}: ${e.tipo}\n`;
                    md += `- **Descrição:** ${e.descricao}\n`;
                    if (e.mencionamentos) {
                        md += `- **Mencionamentos:** ${e.mencionamentos}\n`;
                    }
                    md += '\n';
                });
            }
        });
    }

    if (data.regras && data.regras.length > 0) {
        md += `## Regras\n`;
        data.regras.forEach(r => {
            md += `${r.ordem}. ${r.descricao}\n`;
        });
        md += '\n';
    }

    if (data.referencias && data.referencias.length > 0) {
        md += `## Referências\n`;
        data.referencias.forEach(r => {
            md += `- ${r.descricao}\n`;
        });
        md += '\n';
    }
    
    if (data.saidas && (data.saidas.estilo || data.saidas.instrucoes)) {
        md += `## Saídas\n`;
        if (data.saidas.estilo) md += `**Estilo:** ${data.saidas.estilo}\n`;
        if (data.saidas.instrucoes) md += `**Instruções:** ${data.saidas.instrucoes}\n`;
        md += '\n';
    }
    
    if (data.checklist && data.checklist.length > 0) {
        md += `## Checklist\n`;
        data.checklist.forEach(c => {
            md += `- [ ] ${c.descricao}\n`;
        });
        md += '\n';
    }
    
    if (data.resultadoDesejado) {
        md += `## Resultado Desejado\n${data.resultadoDesejado}\n`;
    }

    return md;
}

const cleanDataForIa = (data: PromptData) => {
  const cleanedData = JSON.parse(JSON.stringify(data));
  
  if (cleanedData.processos) {
    cleanedData.processos = cleanedData.processos.map((p: Omit<Processo, 'id'>) => {
        const { id, descricao, ...rest } = p;
        const newProcess = { ...rest, nome: descricao, etapas: [] as any[] };
        
        if (p.etapas) {
            newProcess.etapas = p.etapas.map((e: Omit<Etapa, 'id'>) => {
                const { id, ordem, tipo, descricao, mencionamentos } = e;
                const etapaFinal: any = { ordem };
                etapaFinal[tipo] = descricao;
                etapaFinal.mencionamentos = mencionamentos;
                return etapaFinal;
            });
        }
        return newProcess;
    });
  }
  
  if (cleanedData.regras) {
    cleanedData.regras = cleanedData.regras.map(({id, ...rest}: any) => rest);
  }
  if (cleanedData.referencias) {
    cleanedData.referencias = cleanedData.referencias.map(({id, ...rest}: any) => rest);
  }
  if (cleanedData.checklist) {
    cleanedData.checklist = cleanedData.checklist.map(({id, checked, ...rest}: any) => rest);
  }

  delete cleanedData.id;
  return cleanedData;
};


interface ExportDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  data: PromptData;
}

export function ExportDialog({ isOpen, onOpenChange, data }: ExportDialogProps) {
  const { toast } = useToast();
  
  const cleanedData = cleanDataForIa(data);
  const jsonString = JSON.stringify(cleanedData, null, 2);
  const markdownString = generateMarkdown(data);
  
  const handleExportFile = () => {
    try {
      const jsonBlob = new Blob([jsonString], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(jsonBlob);
      link.download = 'prompt.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: "Sucesso", description: "JSON exportado." });
    } catch (error) {
      toast({ variant: "destructive", title: "Erro", description: "Falha ao exportar JSON." });
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copiado!', description: `${type} copiado para a área de transferência.` });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Exportar / Visualizar</DialogTitle>
          <DialogDescription>
            Copie, baixe o arquivo JSON ou visualize a saída formatada do prompt.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 min-h-0">
          <Tabs defaultValue="preview" className="flex flex-col h-full">
            <TabsList>
              <TabsTrigger value="preview">Preview do Texto</TabsTrigger>
              <TabsTrigger value="json">JSON para IA</TabsTrigger>
            </TabsList>
            <TabsContent value="preview" className="flex-1 overflow-auto mt-2">
                <div className="relative">
                    <pre className="p-4 bg-muted rounded-md whitespace-pre-wrap break-words font-body text-sm">
                        {markdownString}
                    </pre>
                </div>
            </TabsContent>
            <TabsContent value="json" className="flex-1 overflow-auto mt-2">
                <div className="relative">
                    <pre className="p-4 bg-muted rounded-md text-sm">
                        <code>{jsonString}</code>
                    </pre>
                </div>
            </TabsContent>
          </Tabs>
        </div>
        <DialogFooter className="gap-2 sm:justify-end">
            <Button variant="outline" onClick={() => copyToClipboard(jsonString, 'JSON')}>
                <ClipboardCopy className="mr-2 h-4 w-4"/>
                Copiar JSON
            </Button>
            <Button onClick={handleExportFile}>
                <Download className="mr-2 h-4 w-4"/>
                Exportar Arquivo
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
