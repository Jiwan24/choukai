import { notFound } from 'next/navigation';
import { readMateri } from '@/lib/store';
import { seedMateri } from '@/lib/seed';
import PracticeClient from './PracticeClient';

export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;

export default async function PracticePage({ params }: { params: Params }) {
  const { id } = await params;

  let items = await readMateri();
  if (items.length === 0) items = seedMateri;

  const materi = items.find((m) => m.id === id);
  if (!materi || materi.draft) notFound();

  return <PracticeClient materi={materi} babLabel={`第${materi.bab}課`} />;
}
