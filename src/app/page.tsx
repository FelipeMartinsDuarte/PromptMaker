
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { PlusCircle } from 'lucide-react';

import type { PromptData, Processo, Regra, Referencia, ChecklistItem, ProcessoTipo } from '@/types/prompt';
import { Header } from '@/components/prompt-maker/Header';
import { ProcessBuilder } from '@/components/prompt-maker/ProcessBuilder';
import { RuleManager } from '@/components/prompt-maker/RuleManager';
import { HistorySheet } from '@/components/prompt-maker/HistorySheet';
import { useToast } from '@/hooks/use-toast';
import { ImportDialog } from '@/components/prompt-maker/ImportDialog';
import { ExportDialog } from '@/components/prompt-maker/ExportDialog';
import { ClearDialog } from '@/components/prompt-maker/ClearDialog';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const initialData: PromptData = {
  objetivo: '',
  processos: [],
  regras: [],
  referencias: [],
  saidas: { estilo: '', instrucoes: '' },
  checklist: [],
  resultadoDesejado: '',
};

const fieldLabels: Record<keyof Omit<PromptData, 'id'>, string> = {
  objetivo: 'Objetivo',
  processos: 'Processos',
  regras: 'Regras',
  referencias: 'Referências',
  saidas: 'Saídas',
  checklist: 'Checklist',
  resultadoDesejado: 'Resultado Desejado',
};

const totalAnimatedElements = 9;
const tipoProcesso: ProcessoTipo[] = ['revisao', 'acao', 'correcao', 'edicao', 'debug'];

export default function PromptMakerPage() {
  const [data, setData] = useState<PromptData>(initialData);
  const [history, setHistory] = useState<PromptData[]>([]);
  const [isHistoryOpen, setHistoryOpen] = useState(false);
  const [isImportOpen, setImportOpen] = useState(false);
  const [isExportOpen, setExportOpen] = useState(false);
  const [isClearOpen, setClearOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [animatedIndex, setAnimatedIndex] = useState(0);
  const { toast } = useToast();
  const historyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimatedIndex(prevIndex => (prevIndex + 1) % totalAnimatedElements);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('promptMakerHistory');
      if (savedHistory) {
        const parsedHistory = JSON.parse(savedHistory);
        setHistory(parsedHistory);
        if (parsedHistory.length > 0) {
          const latestData = { ...initialData, ...parsedHistory[0] };
          setData(latestData);
        }
      }
    } catch (error) {
      console.error("Failed to load history from localStorage", error);
      toast({ variant: "destructive", title: "Erro", description: "Falha ao carregar o histórico." });
    }
  }, [toast]);
  
  const updateHistory = useCallback((newData: PromptData) => {
    setHistory(prevHistory => {
        const newHistory = [newData, ...prevHistory.filter(h => JSON.stringify(h) !== JSON.stringify(newData))].slice(0, 50);
        try {
            localStorage.setItem('promptMakerHistory', JSON.stringify(newHistory));
        } catch (error) {
            console.error("Failed to save history to localStorage", error);
        }
        return newHistory;
    });
  }, []);

  const debouncedUpdateHistory = useCallback((newData: PromptData) => {
    if (historyTimeoutRef.current) {
        clearTimeout(historyTimeoutRef.current);
    }
    historyTimeoutRef.current = setTimeout(() => {
        updateHistory(newData);
    }, 1500);
  }, [updateHistory]);
  
  const calculateProgress = useCallback((currentData: PromptData) => {
    const fieldsStatus = {
        objetivo: !!currentData.objetivo,
        processos: (currentData.processos || []).length > 0,
        regras: (currentData.regras || []).length > 0,
        referencias: (currentData.referencias || []).length > 0,
        saidas: !!((currentData.saidas || {}).estilo || (currentData.saidas || {}).instrucoes),
        checklist: (currentData.checklist || []).length > 0,
        resultadoDesejado: !!currentData.resultadoDesejado,
    };

    const completedFields = Object.values(fieldsStatus).filter(Boolean).length;
    const totalFields = Object.keys(fieldsStatus).length;
    
    const newMissingFields = Object.entries(fieldsStatus)
        .filter(([, isCompleted]) => !isCompleted)
        .map(([key]) => fieldLabels[key as keyof typeof fieldLabels]);
    
    setMissingFields(newMissingFields);

    return (completedFields / totalFields) * 100;
  }, []);

  useEffect(() => {
    setProgress(calculateProgress(data));
  }, [data, calculateProgress]);


  const handleSetData = (newData: PromptData | ((prevData: PromptData) => PromptData)) => {
    const updatedData = typeof newData === 'function' ? newData(data) : newData;
    setData(updatedData);
    debouncedUpdateHistory(updatedData);
  };
  
  const processImportedJson = (jsonString: string) => {
    try {
        const parsed = JSON.parse(jsonString);

        const mappedData: PromptData = {
            objetivo: parsed.objetivo || '',
            processos: (parsed.processos || []).map((p: any, pIndex: number): Processo => ({
                id: crypto.randomUUID(),
                ordem: p.ordem || pIndex + 1,
                descricao: p.descricao || p.nome || '',
                etapas: (p.etapas || []).map((e: any, eIndex: number) => {
                    const tipo = e.tipo || Object.keys(e).find(k => tipoProcesso.includes(k as any)) || 'revisao';
                    const descricao = e.descricao || e[tipo] || '';
                    return {
                        id: crypto.randomUUID(),
                        ordem: e.ordem || eIndex + 1,
                        tipo: tipo,
                        descricao: descricao,
                        mencionamentos: e.mencionamentos || e.mencoes || e.detalhe || '',
                    };
                })
            })),
            regras: (parsed.regras || parsed.Regras || []).map((r: any, rIndex: number): Regra => ({
                id: crypto.randomUUID(),
                ordem: r.ordem || rIndex + 1,
                descricao: r.descricao || ''
            })),
            referencias: (parsed.referencias || []).map((r: any): Referencia => ({
                id: crypto.randomUUID(),
                descricao: r.descricao || r.valor || ''
            })),
            saidas: {
                estilo: parsed.saidas?.estilo || parsed.saida?.formato || '',
                instrucoes: parsed.saidas?.instrucoes || (Array.isArray(parsed.saida?.secoes) ? parsed.saida.secoes.join(', ') : '')
            },
            checklist: (parsed.checklist || []).map((c: any): ChecklistItem => ({
                id: crypto.randomUUID(),
                descricao: typeof c === 'string' ? c : c.descricao || '',
                checked: false,
            })),
            resultadoDesejado: parsed.resultadoDesejado || parsed.Resultado || ''
        };

        handleSetData({ ...initialData, ...mappedData });
        toast({ title: "Sucesso", description: "JSON importado com sucesso." });
        setImportOpen(false);
    } catch (error) {
        console.error("Failed to parse JSON", error);
        toast({ variant: "destructive", title: "Erro de Importação", description: "O conteúdo fornecido não é um JSON válido." });
    }
  };

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result;
        if (typeof content === 'string') {
          processImportedJson(content);
        }
      };
      reader.readAsText(file);
    }
    event.target.value = '';
  };
  
  const handleRestoreHistory = (index: number) => {
    const restoredData = { ...initialData, ...history[index] };
    setData(restoredData);
    setHistoryOpen(false);
    toast({ title: "Restaurado", description: "Versão do histórico restaurada." });
  };
  
  const handleDeleteHistory = (index: number) => {
    const newHistory = history.filter((_, i) => i !== index);
    setHistory(newHistory);
    localStorage.setItem('promptMakerHistory', JSON.stringify(newHistory));
    toast({ title: "Excluído", description: "Versão do histórico excluída." });
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('promptMakerHistory');
    setHistoryOpen(false);
    toast({ title: "Histórico Limpo", description: "Todo o histórico foi apagado." });
  };
  
  const handleClearForm = () => {
    handleSetData(initialData);
    setClearOpen(false);
    toast({ title: "Formulário Limpo", description: "Todos os campos foram resetados." });
  };


  const addReferencia = () => handleSetData(prev => ({ ...prev, referencias: [...(prev.referencias || []), { id: crypto.randomUUID(), descricao: '' }] }));
  const updateReferencia = (index: number, value: string) => handleSetData(prev => {
    const newReferencias = [...(prev.referencias || [])];
    newReferencias[index].descricao = value;
    return { ...prev, referencias: newReferencias };
  });
  const removeReferencia = (id: string) => handleSetData(prev => ({ ...prev, referencias: (prev.referencias || []).filter(r => r.id !== id) }));
  
  const addChecklistItem = () => handleSetData(prev => ({ ...prev, checklist: [...(prev.checklist || []), { id: crypto.randomUUID(), descricao: '', checked: false }] }));
  const updateChecklistItem = (index: number, value: string) => handleSetData(prev => {
      const newChecklist = [...(prev.checklist || [])];
      newChecklist[index].descricao = value;
      return { ...prev, checklist: newChecklist };
  });
  const removeChecklistItem = (id: string) => handleSetData(prev => ({...prev, checklist: (prev.checklist || []).filter(c => c.id !== id)}));

  const renderAnimatedTitle = (index: number, text: string) => {
    const isAnimated = animatedIndex === index;
    return (
      <motion.div
        animate={isAnimated ? { backgroundPosition: ["0% 0%", "100% 100%"] } : {}}
        transition={{ duration: 3, ease: "linear", repeat: isAnimated ? Infinity : 0 }}
        className={isAnimated ? 'animate-rainbow-text' : ''}
      >
        <CardTitle>{text}</CardTitle>
      </motion.div>
    );
  };
  
  const renderAnimatedAccordionTrigger = (index: number, children: React.ReactNode) => {
    const isAnimated = animatedIndex === index;
    return (
      <AccordionTrigger className="text-lg font-semibold">
          <motion.span
              animate={isAnimated ? { backgroundPosition: ["0% 0%", "100% 100%"] } : {}}
              transition={{ duration: 3, ease: "linear", repeat: isAnimated ? Infinity : 0 }}
              className={isAnimated ? 'animate-rainbow-text' : ''}
          >
              {children}
          </motion.span>
      </AccordionTrigger>
    );
  };

  return (
    <div className="flex flex-row min-h-screen bg-background text-foreground font-body">
      <div className="fixed left-0 top-0 h-full w-2 z-20 flex flex-col">
        <Progress value={progress} className="h-full w-2" orientation="vertical" />
      </div>
      
      <TooltipProvider>
        <div className="fixed left-4 top-4 z-30 flex flex-col gap-2">
          {missingFields.map(field => (
            <Tooltip key={field}>
              <TooltipTrigger asChild>
                <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{field}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>

      <div className="flex flex-col flex-1 pl-8">
        <Header
          animatedIndex={animatedIndex}
          onImport={() => setImportOpen(true)}
          onExport={() => setExportOpen(true)}
          onHistory={() => setHistoryOpen(true)}
          onClear={() => setClearOpen(true)}
        />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            <Card>
              <CardHeader>
                {renderAnimatedTitle(1, 'Configuração do Prompt')}
              </CardHeader>
              <CardContent>
                <Accordion type="multiple" className="w-full space-y-4" defaultValue={['item-1']}>
                  <AccordionItem value="item-1">
                    {renderAnimatedAccordionTrigger(2, 'Objetivo')}
                    <AccordionContent>
                      <Textarea
                        placeholder="Descreva o objetivo principal do prompt..."
                        value={data.objetivo}
                        onChange={(e) => handleSetData(prev => ({...prev, objetivo: e.target.value}))}
                        className="min-h-[100px]"
                      />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="item-2">
                    {renderAnimatedAccordionTrigger(3, 'Processos')}
                    <AccordionContent>
                      <ProcessBuilder 
                        processes={data.processos || []} 
                        setProcesses={(newProcesses) => handleSetData(prev => ({ ...prev, processos: newProcesses }))}
                      />
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="item-3">
                    {renderAnimatedAccordionTrigger(4, 'Regras')}
                    <AccordionContent>
                      <RuleManager 
                        rules={data.regras || []}
                        setRules={(newRules) => handleSetData(prev => ({ ...prev, regras: newRules }))}
                      />
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="item-4">
                    {renderAnimatedAccordionTrigger(5, 'Referências')}
                    <AccordionContent className="space-y-4">
                      {(data.referencias || []).map((ref, index) => (
                        <div key={ref.id} className="flex items-center gap-2">
                          <Input value={ref.descricao} onChange={(e) => updateReferencia(index, e.target.value)} placeholder={`Referência ${index + 1}`}/>
                          <Button variant="ghost" size="icon" onClick={() => removeReferencia(ref.id)}>-</Button>
                        </div>
                      ))}
                      <Button variant="outline" onClick={addReferencia} className="mt-2"><PlusCircle className="mr-2 h-4 w-4"/> Adicionar Referência</Button>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="item-5">
                    {renderAnimatedAccordionTrigger(6, 'Saídas')}
                    <AccordionContent className="space-y-4">
                        <div>
                            <Label htmlFor="output-style">Estilo de Saída</Label>
                            <Input id="output-style" value={data.saidas?.estilo || ''} onChange={e => handleSetData(prev => ({...prev, saidas: {...prev.saidas, estilo: e.target.value}}))} placeholder="Ex: Markdown, JSON..."/>
                        </div>
                        <div>
                            <Label htmlFor="output-instructions">Instruções de Saída</Label>
                            <Textarea id="output-instructions" value={data.saidas?.instrucoes || ''} onChange={e => handleSetData(prev => ({...prev, saidas: {...prev.saidas, instrucoes: e.target.value}}))} placeholder="Instruções detalhadas para a formatação da saída..."/>
                        </div>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="item-6">
                    {renderAnimatedAccordionTrigger(7, 'Checklist')}
                    <AccordionContent className="space-y-4">
                       {(data.checklist || []).map((item, index) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <Checkbox checked={item.checked} onCheckedChange={checked => handleSetData(prev => {
                              const newChecklist = [...(prev.checklist || [])];
                              newChecklist[index].checked = !!checked;
                              return {...prev, checklist: newChecklist};
                          })} />
                          <Input value={item.descricao} onChange={(e) => updateChecklistItem(index, e.target.value)} placeholder={`Item ${index + 1}`}/>
                          <Button variant="ghost" size="icon" onClick={() => removeChecklistItem(item.id)}>-</Button>
                        </div>
                      ))}
                      <Button variant="outline" onClick={addChecklistItem} className="mt-2"><PlusCircle className="mr-2 h-4 w-4"/> Adicionar Item</Button>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="item-7">
                    {renderAnimatedAccordionTrigger(8, 'Resultado Desejado')}
                    <AccordionContent>
                       <Textarea
                          placeholder="Descreva o resultado final esperado..."
                          value={data.resultadoDesejado}
                          onChange={(e) => handleSetData(prev => ({ ...prev, resultadoDesejado: e.target.value }))}
                          className="min-h-[100px]"
                        />
                    </AccordionContent>
                  </AccordionItem>

                </Accordion>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
      <ImportDialog 
        isOpen={isImportOpen}
        onOpenChange={setImportOpen}
        onFileSelect={handleImportFile}
        onTextSubmit={processImportedJson}
      />
       <ExportDialog 
        isOpen={isExportOpen}
        onOpenChange={setExportOpen}
        data={data}
      />
      <HistorySheet 
        isOpen={isHistoryOpen} 
        onOpenChange={setHistoryOpen}
        history={history}
        onRestore={handleRestoreHistory}
        onDelete={handleDeleteHistory}
        onClear={handleClearHistory}
      />
      <ClearDialog
        isOpen={isClearOpen}
        onOpenChange={setClearOpen}
        onConfirm={handleClearForm}
      />
    </div>
  );
}

    