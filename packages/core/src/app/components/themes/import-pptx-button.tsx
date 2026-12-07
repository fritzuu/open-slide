import { FileUp, Loader2 } from 'lucide-react';
import { type ChangeEvent, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { importPptxAsTheme } from '@/lib/agent/use-agent';

export function ImportPptxThemeButton({
  size = 'sm',
  variant = 'outline',
}: {
  size?: 'xs' | 'sm' | 'default';
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [importing, setImporting] = useState(false);

  const onFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || importing) return;
    setImporting(true);
    try {
      const result = await importPptxAsTheme(file);
      toast.success(
        `Extracted ${result.slideCount} slide(s) & ${result.assetCount} asset(s) — generating "${result.slug}" theme…`,
      );
    } catch (err) {
      toast.error('Failed to import PPTX template', {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        className="hidden"
        onChange={onFileChange}
      />
      <Button
        type="button"
        size={size}
        variant={variant}
        disabled={importing}
        onClick={() => inputRef.current?.click()}
      >
        {importing ? (
          <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
        ) : (
          <FileUp className="size-3.5" />
        )}
        {importing ? 'Importing PPTX…' : 'Import PPTX Theme'}
      </Button>
    </>
  );
}
