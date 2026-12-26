import { useState } from 'react';
import { Button } from '@mui/material';
import DownloadIcon from '@mui/icons-material/FileDownloadOutlined';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';

/** Gets a document from the API and saves it, with a wait and any problem shown */
export function DownloadButton({
  path,
  fileName,
  label,
  describe,
}: {
  path: string;
  fileName: string;
  label: string;
  /** For screen readers, when several buttons on a page share a label */
  describe?: string;
}) {
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const file = await coreService.get<Blob>(path, {
        responseType: 'blob',
        timeout: 60_000,
      });
      if (file.error) throw new Error(file.error);
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      toast.error((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <Button
      startIcon={<DownloadIcon />}
      loading={busy}
      loadingPosition="start"
      aria-label={describe}
      onClick={() => void download()}
    >
      {label}
    </Button>
  );
}
