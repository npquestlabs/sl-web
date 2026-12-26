import { useEffect, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  ButtonBase,
  Dialog,
  DialogActions,
  DialogContent,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import AddAPhotoIcon from '@mui/icons-material/AddAPhotoOutlined';
import BrokenImageIcon from '@mui/icons-material/BrokenImageOutlined';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';

export const MAX_PHOTOS = 6;
const MAX_MB = 10;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const SIZE = 104;

/** Why this file can't be used, or undefined if it can */
function problemWith(file: File): string | undefined {
  if (!TYPES.includes(file.type)) {
    return `${file.name} is not a photo we can use. Choose a JPEG or PNG picture.`;
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    return `${file.name} is too big. Use a photo under ${MAX_MB} MB.`;
  }
}

/** Throws with a message for the person if it didn't work */
export async function uploadPhoto(requestId: string, file: File) {
  const body = new FormData();
  body.append('file', file);
  const result = await coreService.post<object>(
    `/maintenance/${requestId}/photos`,
    body,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120_000, // a photo on a slow network
    },
  );
  if (result.error) throw new Error(result.error);
}

/** Picks photos from the phone. Says what is wrong with any it can't use */
export function AddPhotos({
  room,
  busy,
  onPick,
}: {
  /** How many more fit */
  room: number;
  busy?: boolean;
  onPick: (files: File[]) => void;
}) {
  if (room <= 0) return null;
  return (
    <Button
      component="label"
      variant="outlined"
      startIcon={<AddAPhotoIcon />}
      loading={busy}
      loadingPosition="start"
      sx={{ alignSelf: 'flex-start' }}
    >
      Add photos
      <Box
        component="input"
        type="file"
        multiple
        accept={TYPES.join(',')}
        disabled={busy}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = ''; // so the same photo can be chosen again
          const good = files.filter((f) => {
            const problem = problemWith(f);
            if (problem) toast.error(problem);
            return !problem;
          });
          if (good.length > room) {
            toast.error(`You can add up to ${MAX_PHOTOS} photos.`);
          }
          if (good.length) onPick(good.slice(0, room));
        }}
        sx={{
          // Hidden from sight, but still reachable by keyboard
          position: 'absolute',
          inset: 0,
          opacity: 0,
          cursor: 'pointer',
          fontSize: 0,
        }}
      />
    </Button>
  );
}

/** An address for a file in memory, given back when it is no longer shown */
function useBlobUrl(blob: Blob | undefined) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blob) return;
    const made = URL.createObjectURL(blob);
    setUrl(made);
    return () => {
      setUrl(undefined);
      URL.revokeObjectURL(made);
    };
  }, [blob]);
  return url;
}

const square = {
  width: SIZE,
  height: SIZE,
  objectFit: 'cover',
  borderRadius: 1,
  display: 'block',
} as const;

/** Photos chosen but not sent yet */
export function ChosenPhotos({
  files,
  onRemove,
}: {
  files: File[];
  onRemove: (file: File) => void;
}) {
  if (files.length === 0) return null;
  return (
    <Row>
      {files.map((file, i) => (
        <Stack key={`${file.name}-${file.lastModified}-${i}`}>
          <Chosen file={file} number={i + 1} />
          <Button
            onClick={() => onRemove(file)}
            aria-label={`Remove photo ${i + 1}`}
          >
            Remove
          </Button>
        </Stack>
      ))}
    </Row>
  );
}

function Chosen({ file, number }: { file: File; number: number }) {
  const url = useBlobUrl(file);
  return url ? (
    <Box component="img" src={url} alt={`Photo ${number}`} sx={square} />
  ) : (
    <Skeleton variant="rounded" width={SIZE} height={SIZE} />
  );
}

/** Photos are private, so they are fetched as this person, not linked to */
function usePhoto(requestId: string, photoId: string, size: 'thumb' | 'full') {
  const { data, error } = useQuery({
    queryKey: ['repair-photo', photoId, size],
    staleTime: Infinity, // a photo never changes
    queryFn: async () => {
      const result = await coreService.get<Blob>(
        `/maintenance/${requestId}/photos/${photoId}`,
        { params: { size }, responseType: 'blob', timeout: 60_000 },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  return { url: useBlobUrl(data), error };
}

const Row = ({ children }: { children: ReactNode }) => (
  <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5 }}>
    {children}
  </Stack>
);

/** The photos on a repair: tap one to see it big. Add or remove them here */
export function RepairPhotos({
  requestId,
  photos,
  canChange,
}: {
  requestId: string;
  /** `mine: false`: somebody else's, so not theirs to remove */
  photos: { id: string; mine?: boolean }[];
  canChange: boolean;
}) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<number>();
  const shown = open === undefined ? undefined : photos[open];

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } catch (e) {
      toast.error((e as Error).message);
    }
    await queryClient.invalidateQueries({ queryKey: ['maintenance'] });
    setBusy(false);
  };

  return (
    <Stack spacing={1.5}>
      {photos.length > 0 ? (
        <Row>
          {photos.map((p, i) => (
            <ButtonBase
              key={p.id}
              onClick={() => setOpen(i)}
              aria-label={`See photo ${i + 1} of ${photos.length}`}
              focusRipple
              sx={{ borderRadius: 1 }}
            >
              <Thumb requestId={requestId} photoId={p.id} />
            </ButtonBase>
          ))}
        </Row>
      ) : (
        <Typography color="text.secondary">No photos.</Typography>
      )}
      {canChange && (
        <AddPhotos
          room={MAX_PHOTOS - photos.length}
          busy={busy}
          onPick={(files) =>
            void run(async () => {
              // One at a time: kinder to a slow connection
              for (const file of files) await uploadPhoto(requestId, file);
            })
          }
        />
      )}
      {shown && (
        <Dialog
          open
          fullWidth
          maxWidth="md"
          onClose={() => setOpen(undefined)}
          aria-label={`Photo ${open! + 1} of ${photos.length}`}
        >
          <DialogContent>
            <Big requestId={requestId} photoId={shown.id} />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            {canChange && shown.mine !== false && (
              <Button
                color="error"
                loading={busy}
                onClick={() =>
                  void run(async () => {
                    const result = await coreService.delete<object>(
                      `/maintenance/${requestId}/photos/${shown.id}`,
                    );
                    if (result?.error) throw new Error(result.error);
                    setOpen(undefined);
                  })
                }
              >
                Remove photo
              </Button>
            )}
            {photos.length > 1 && (
              <Button onClick={() => setOpen((open! + 1) % photos.length)}>
                Next photo
              </Button>
            )}
            <Button variant="contained" onClick={() => setOpen(undefined)}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Stack>
  );
}

const Broken = () => (
  <Stack
    sx={{
      ...square,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: 'action.hover',
      color: 'text.secondary',
    }}
  >
    <BrokenImageIcon titleAccess="This photo could not be loaded" />
  </Stack>
);

// The button around it says which photo it is
function Thumb(props: { requestId: string; photoId: string }) {
  const { url, error } = usePhoto(props.requestId, props.photoId, 'thumb');
  if (url) return <Box component="img" src={url} alt="" sx={square} />;
  if (error) return <Broken />;
  return <Skeleton variant="rounded" width={SIZE} height={SIZE} />;
}

function Big(props: { requestId: string; photoId: string }) {
  const { url, error } = usePhoto(props.requestId, props.photoId, 'full');
  if (url) {
    return (
      <Box
        component="img"
        src={url}
        alt="The problem, as photographed"
        sx={{
          display: 'block',
          maxWidth: '100%',
          maxHeight: '70dvh',
          mx: 'auto',
        }}
      />
    );
  }
  if (error) return <Typography role="alert">{error.message}</Typography>;
  return <Skeleton variant="rounded" height={320} />;
}
