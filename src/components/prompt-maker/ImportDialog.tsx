'use client';

import React, { useState, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface ImportDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onFileSelect: (event: ChangeEvent<HTMLInputElement>) => void;
  onTextSubmit: (text: string) => void;
}

export function ImportDialog({ isOpen, onOpenChange, onFileSelect, onTextSubmit }: ImportDialogProps) {
  const [textValue, setTextValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmitText = () => {
    if (textValue.trim()) {
      onTextSubmit(textValue);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Importar JSON</DialogTitle>
          <DialogDescription>
            Cole o conteúdo do JSON abaixo ou importe um arquivo do seu computador.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid w-full gap-1.5">
            <Label htmlFor="json-paste">Colar JSON</Label>
            <Textarea 
              placeholder="Cole o conteúdo do seu JSON aqui..." 
              id="json-paste"
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              className="min-h-[150px]"
            />
          </div>
        </div>
        <DialogFooter>
          <input
            type="file"
            ref={fileInputRef}
            onChange={onFileSelect}
            className="hidden"
            accept=".json"
          />
          <Button type="button" variant="outline" onClick={handleImportClick}>Importar de Arquivo</Button>
          <Button type="submit" onClick={handleSubmitText}>Importar Texto</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
