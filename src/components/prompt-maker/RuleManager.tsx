'use client';

import type { Regra } from '@/types/prompt';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle, Trash2, ArrowUp, ArrowDown } from 'lucide-react';

interface RuleManagerProps {
    rules: Regra[];
    setRules: (rules: Regra[]) => void;
}

export function RuleManager({ rules, setRules }: RuleManagerProps) {
    
    const updateAndRenumber = (newRules: Regra[]) => {
        const renumbered = newRules.map((r, i) => ({ ...r, ordem: i + 1 }));
        setRules(renumbered);
    };
    
    const addRule = () => {
        const newRule: Regra = {
            id: crypto.randomUUID(),
            ordem: rules.length + 1,
            descricao: '',
        };
        updateAndRenumber([...rules, newRule]);
    };

    const removeRule = (id: string) => {
        updateAndRenumber(rules.filter(r => r.id !== id));
    };

    const updateRule = (id: string, value: string) => {
        const newRules = rules.map(r => r.id === id ? { ...r, descricao: value } : r);
        setRules(newRules); // No renumbering needed
    };

    const moveRule = (index: number, direction: 'up' | 'down') => {
        const newRules = [...rules];
        if (direction === 'up' && index > 0) {
            [newRules[index - 1], newRules[index]] = [newRules[index], newRules[index - 1]];
        }
        if (direction === 'down' && index < newRules.length - 1) {
            [newRules[index + 1], newRules[index]] = [newRules[index], newRules[index + 1]];
        }
        updateAndRenumber(newRules);
    };

    return (
        <div className="space-y-2">
            {rules.map((rule, index) => (
                <div key={rule.id} className="flex items-center gap-2">
                    <span className="font-mono text-muted-foreground">{rule.ordem.toString().padStart(2, '0')}.</span>
                    <Input
                        value={rule.descricao}
                        onChange={(e) => updateRule(rule.id, e.target.value)}
                        placeholder={`Descrição da Regra ${rule.ordem}`}
                    />
                    <div className="flex items-center">
                        <Button variant="ghost" size="icon" onClick={() => moveRule(index, 'up')} disabled={index === 0}><ArrowUp className="h-4 w-4"/></Button>
                        <Button variant="ghost" size="icon" onClick={() => moveRule(index, 'down')} disabled={index === rules.length - 1}><ArrowDown className="h-4 w-4"/></Button>
                        <Button variant="ghost" size="icon" onClick={() => removeRule(rule.id)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                    </div>
                </div>
            ))}
            <Button variant="outline" onClick={addRule} className="w-full mt-2"><PlusCircle className="mr-2 h-4 w-4"/> Adicionar Regra</Button>
        </div>
    );
}
