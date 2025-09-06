
'use client';

import type { Processo, Etapa, ProcessoTipo } from '@/types/prompt';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { PlusCircle, Trash2, ArrowUp, ArrowDown, RotateCcw } from 'lucide-react';

interface ProcessBuilderProps {
    processes: Processo[];
    setProcesses: (processes: Processo[]) => void;
}

const tipoProcesso: ProcessoTipo[] = ['revisao', 'acao', 'correcao', 'edicao', 'debug'];

export function ProcessBuilder({ processes, setProcesses }: ProcessBuilderProps) {
    
    const updateAndRenumber = (newProcesses: Processo[]) => {
        const renumbered = newProcesses.map((p, i) => ({
            ...p,
            ordem: i + 1,
            etapas: (p.etapas || []).map((e, j) => ({ ...e, ordem: j + 1 }))
        }));
        setProcesses(renumbered);
    };

    const addProcess = () => {
        const newProcess: Processo = {
            id: crypto.randomUUID(),
            ordem: processes.length + 1,
            descricao: '',
            etapas: [],
        };
        updateAndRenumber([...processes, newProcess]);
    };

    const removeProcess = (id: string) => {
        updateAndRenumber(processes.filter(p => p.id !== id));
    };

    const updateProcess = (id: string, field: keyof Omit<Processo, 'etapas' | 'id'>, value: any) => {
        const newProcesses = processes.map(p => p.id === id ? { ...p, [field]: value } : p);
        setProcesses(newProcesses); 
    };

    const moveProcess = (index: number, direction: 'up' | 'down') => {
        const newProcesses = [...processes];
        if (direction === 'up' && index > 0) {
            [newProcesses[index - 1], newProcesses[index]] = [newProcesses[index], newProcesses[index - 1]];
        }
        if (direction === 'down' && index < newProcesses.length - 1) {
            [newProcesses[index + 1], newProcesses[index]] = [newProcesses[index], newProcesses[index + 1]];
        }
        updateAndRenumber(newProcesses);
    };

    const addStep = (processId: string) => {
        const newProcesses = processes.map(p => {
            if (p.id === processId) {
                const newStep: Etapa = {
                    id: crypto.randomUUID(),
                    ordem: (p.etapas || []).length + 1,
                    tipo: 'revisao',
                    descricao: '',
                    mencionamentos: '',
                };
                return { ...p, etapas: [...(p.etapas || []), newStep] };
            }
            return p;
        });
        updateAndRenumber(newProcesses);
    };

    const removeStep = (processId: string, stepId: string) => {
        const newProcesses = processes.map(p => {
            if (p.id === processId) {
                return { ...p, etapas: (p.etapas || []).filter(e => e.id !== stepId) };
            }
            return p;
        });
        updateAndRenumber(newProcesses);
    };

    const updateStep = (processId: string, stepId: string, field: keyof Omit<Etapa, 'id' | 'ordem'>, value: any) => {
        const newProcesses = processes.map(p => {
            if (p.id === processId) {
                const newEtapas = (p.etapas || []).map(e => e.id === stepId ? { ...e, [field]: value } : e);
                return { ...p, etapas: newEtapas };
            }
            return p;
        });
        setProcesses(newProcesses);
    };
    
    const moveStep = (processId: string, stepIndex: number, direction: 'up' | 'down') => {
        const newProcesses = processes.map(p => {
            if (p.id === processId) {
                const newEtapas = [...(p.etapas || [])];
                if (direction === 'up' && stepIndex > 0) {
                    [newEtapas[stepIndex - 1], newEtapas[stepIndex]] = [newEtapas[stepIndex], newEtapas[stepIndex - 1]];
                }
                if (direction === 'down' && stepIndex < newEtapas.length - 1) {
                    [newEtapas[stepIndex + 1], newEtapas[stepIndex]] = [newEtapas[stepIndex], newEtapas[stepIndex + 1]];
                }
                return { ...p, etapas: newEtapas };
            }
            return p;
        });
        updateAndRenumber(newProcesses);
    };

    const resetStep = (processId: string, stepId: string) => {
         const newProcesses = processes.map(p => {
            if (p.id === processId) {
                const newEtapas = (p.etapas || []).map(e => {
                    if (e.id === stepId) {
                        return { ...e, tipo: 'revisao', descricao: '', mencionamentos: '' };
                    }
                    return e;
                });
                return { ...p, etapas: newEtapas };
            }
            return p;
        });
        setProcesses(newProcesses);
    };

    return (
        <div className="space-y-4">
            {(processes || []).map((process, pIndex) => (
                <Card key={process.id} className="bg-muted/50">
                    <CardHeader className="flex flex-row items-center justify-between p-4">
                        <h4 className="font-semibold">Processo {process.ordem}</h4>
                        <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => moveProcess(pIndex, 'up')} disabled={pIndex === 0}><ArrowUp className="h-4 w-4"/></Button>
                            <Button variant="ghost" size="icon" onClick={() => moveProcess(pIndex, 'down')} disabled={pIndex === processes.length - 1}><ArrowDown className="h-4 w-4"/></Button>
                            <Button variant="ghost" size="icon" onClick={() => removeProcess(process.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 space-y-4">
                        <div>
                            <Label htmlFor={`process-desc-${process.id}`}>Nome do Processo</Label>
                            <Input id={`process-desc-${process.id}`} value={process.descricao} onChange={e => updateProcess(process.id, 'descricao', e.target.value)} placeholder="Ex: Análise de Documentos"/>
                        </div>

                        <div className="space-y-2">
                             <Label>Etapas ({(process.etapas || []).length})</Label>
                             <Accordion type="multiple" className="w-full space-y-2">
                                {(process.etapas || []).map((etapa, eIndex) => (
                                    <AccordionItem value={`etapa-${etapa.id}`} key={etapa.id} className="border bg-background rounded-md">
                                        <div className="flex items-center pr-2">
                                            <AccordionTrigger className="flex-1 p-3 text-sm font-medium">
                                                Etapa {etapa.ordem}
                                            </AccordionTrigger>
                                            <div className="flex items-center gap-1">
                                                <Button variant="ghost" size="icon" onClick={() => moveStep(process.id, eIndex, 'up')} disabled={eIndex === 0}><ArrowUp className="h-4 w-4"/></Button>
                                                <Button variant="ghost" size="icon" onClick={() => moveStep(process.id, eIndex, 'down')} disabled={eIndex === (process.etapas || []).length - 1}><ArrowDown className="h-4 w-4"/></Button>
                                                <Button variant="ghost" size="icon" onClick={() => resetStep(process.id, etapa.id)}><RotateCcw className="h-4 w-4"/></Button>
                                                <Button variant="ghost" size="icon" onClick={() => removeStep(process.id, etapa.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                            </div>
                                        </div>
                                        <AccordionContent className="p-3 pt-0 grid gap-4">
                                            <div className="space-y-2">
                                                <Label>Tipo da Etapa</Label>
                                                <div className="flex flex-wrap gap-2">
                                                    {tipoProcesso.map(tipo => (
                                                        <Button key={tipo} variant={etapa.tipo === tipo ? 'default' : 'outline'} size="sm" onClick={() => updateStep(process.id, etapa.id, 'tipo', tipo)} className="capitalize">
                                                            {tipo}
                                                        </Button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div>
                                                <Label htmlFor={`etapa-desc-${etapa.id}`}>Descrição</Label>
                                                <Textarea id={`etapa-desc-${etapa.id}`} value={etapa.descricao} onChange={e => updateStep(process.id, etapa.id, 'descricao', e.target.value)} placeholder="Descreva a tarefa para esta etapa..."/>
                                            </div>
                                            <div>
                                                <Label htmlFor={`etapa-menc-${etapa.id}`}>Mencionamentos</Label>
                                                <Textarea id={`etapa-menc-${etapa.id}`} value={etapa.mencionamentos} onChange={e => updateStep(process.id, etapa.id, 'mencionamentos', e.target.value)} placeholder="Se houver, citar rotas, arquivos ou locais relevantes"/>
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                            <Button variant="secondary" size="sm" onClick={() => addStep(process.id)} className="mt-2"><PlusCircle className="mr-2 h-4 w-4"/> Adicionar Etapa</Button>
                        </div>
                    </CardContent>
                </Card>
            ))}
            <Button variant="outline" onClick={addProcess} className="w-full"><PlusCircle className="mr-2 h-4 w-4"/> Adicionar Processo</Button>
        </div>
    );
}
