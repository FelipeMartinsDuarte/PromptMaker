'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { FileUp, FileDown, History, Bot, Eraser } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface HeaderProps {
  onImport: () => void;
  onExport: () => void;
  onHistory: () => void;
  onClear: () => void;
  animatedIndex: number;
}

const MotionHeading = motion.h1;

export function Header({ onImport, onExport, onHistory, onClear, animatedIndex }: HeaderProps) {
  const isAnimated = animatedIndex === 0;

  return (
    <header className="sticky top-0 z-10 w-full bg-background/95 shadow-sm backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Bot className="h-8 w-8" />
          <MotionHeading className={`text-xl font-bold tracking-tighter sm:text-2xl ${isAnimated ? 'animate-rainbow-text' : ''}`}>
            PromptMaker
          </MotionHeading>
        </div>
        <div className="flex items-center gap-2">
           <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onImport} aria-label="Importar JSON">
                  <FileUp className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Importar JSON</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onExport} aria-label="Exportar JSON">
                  <FileDown className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Exportar / Visualizar</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={onHistory} aria-label="Histórico">
                        <History className="h-5 w-5" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Histórico</p>
                </TooltipContent>
            </Tooltip>

            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={onClear} aria-label="Limpar Formulário">
                        <Eraser className="h-5 w-5" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Limpar Formulário</p>
                </TooltipContent>
            </Tooltip>

          </TooltipProvider>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
