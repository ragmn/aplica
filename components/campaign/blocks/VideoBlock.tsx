import { SectionShell } from './SectionShell'
import { LiteYouTube } from './LiteYouTube'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  youtubeId: string
  caption?: string
}

export function VideoBlock({ id, tone, title, youtubeId, caption }: Props) {
  return (
    <SectionShell id={id} blockType="video" tone={tone} title={title}>
      <div className="mx-auto max-w-4xl">
        <LiteYouTube id={youtubeId} title={title ?? caption ?? 'Video'} />
        {caption && <p className="mt-3 text-center text-sm text-slate-500">{caption}</p>}
      </div>
    </SectionShell>
  )
}
