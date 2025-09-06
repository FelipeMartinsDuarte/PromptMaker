'use client';

import type { PromptData } from '@/types/prompt';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2, History, RotateCcw } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface HistorySheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  history: PromptData[];
  onRestore: (index: number) => void;
  onDelete: (index: number) => void;
  onClear: () => void;
}

export function HistorySheet({ isOpen, onOpenChange, history, onRestore, onDelete, onClear }: HistorySheetProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Histórico de Edições</SheetTitle>
          <SheetDescription>
            Veja e gerencie versões salvas anteriormente. O histórico é salvo localmente no seu navegador.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-1 my-4">
          <div className="space-y-2 pr-4">
            {history.length > 0 ? (
              history.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded-md border bg-card hover:bg-muted">
                    <div className="flex items-center gap-2">
                        <History className="h-4 w-4 text-muted-foreground"/>
                        <span className="text-sm">
                            Versão de {new Date().toLocaleString()} {/* Placeholder date */}
                        </span>
                    </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => onRestore(index)}>
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onDelete(index)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-8">
                Nenhuma versão no histórico.
              </div>
            )}
          </div>
        </ScrollArea>
        {history.length > 0 && (
          <SheetFooter>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">Limpar Histórico</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta ação não pode ser desfeita. Isso irá apagar permanentemente todo o seu histórico de edições.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={onClear}>Continuar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
