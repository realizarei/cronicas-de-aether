import { type ChangeEvent, useRef } from 'react';
import type { SaveData } from '@/shared/save';
import { PixelButton } from '../components/PixelButton';
import { downloadSave, readSaveFile } from './saveFile';

interface SaveFileButtonsProps {
  save: SaveData | null;
  /** Recebe nulo quando o arquivo não serve. */
  onImport: (save: SaveData | null) => void;
  onExport: () => void;
}

/** Leva o progresso para um arquivo e traz de volta. */
export function SaveFileButtons({ save, onImport, onExport }: SaveFileButtonsProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const readFile = async ({ currentTarget: input }: ChangeEvent<HTMLInputElement>) => {
    const file = input.files?.[0];
    // Limpo, o campo avisa de novo mesmo se escolherem o mesmo arquivo.
    input.value = '';
    if (!file) return;
    onImport(await file.text().then(readSaveFile, () => null));
  };

  return (
    <div className="title-save-file">
      <PixelButton
        disabled={!save}
        onClick={() => {
          if (!save) return;
          downloadSave(save);
          onExport();
        }}
      >
        Exportar save
      </PixelButton>
      <PixelButton onClick={() => inputRef.current?.click()}>Importar save</PixelButton>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        aria-label="Arquivo de save"
        hidden
        onChange={readFile}
      />
    </div>
  );
}
