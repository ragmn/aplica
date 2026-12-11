import type { ReactNode } from 'react'
import type { RichTextNode } from '@/lib/cms/types'
import { SectionShell } from './SectionShell'

interface Props {
  id: string
  tone?: 'light' | 'alt'
  title?: string
  document: RichTextNode | null
}

/**
 * Tiny renderer for Contentful rich text (no extra dependency).
 * Supports paragraphs, headings, lists, quotes, rules, tables, bold/italic/underline/code
 * and hyperlinks. Embedded entries/assets and entry links are intentionally ignored.
 */
export function RichTextBlock({ id, tone, title, document }: Props) {
  if (!document?.content?.length) return null
  return (
    <SectionShell id={id} blockType="rich-text" tone={tone} title={title}>
      <div className="prose-aplica max-w-3xl">{renderNodes(document.content)}</div>
    </SectionShell>
  )
}

function renderNodes(nodes: RichTextNode[] | undefined): ReactNode[] {
  return (nodes ?? []).map((n, i) => renderNode(n, i))
}

function safeHref(uri: unknown): string | null {
  if (typeof uri !== 'string') return null
  if (uri.startsWith('/') && !uri.startsWith('//')) return uri
  if (/^(https?:|mailto:|tel:)/i.test(uri)) return uri
  if (uri.startsWith('#')) return uri
  return null
}

function renderText(n: RichTextNode, key: number): ReactNode {
  let out: ReactNode = n.value ?? ''
  for (const m of n.marks ?? []) {
    if (m.type === 'bold') out = <strong>{out}</strong>
    else if (m.type === 'italic') out = <em>{out}</em>
    else if (m.type === 'underline') out = <u>{out}</u>
    else if (m.type === 'code') out = <code>{out}</code>
    else if (m.type === 'superscript') out = <sup>{out}</sup>
    else if (m.type === 'subscript') out = <sub>{out}</sub>
  }
  return <span key={key}>{out}</span>
}

function renderNode(n: RichTextNode, key: number): ReactNode {
  const kids = () => renderNodes(n.content)
  switch (n.nodeType) {
    case 'text':
      return renderText(n, key)
    case 'paragraph':
      return <p key={key}>{kids()}</p>
    case 'heading-1':
    case 'heading-2':
      return <h2 key={key}>{kids()}</h2>
    case 'heading-3':
      return <h3 key={key}>{kids()}</h3>
    case 'heading-4':
      return <h4 key={key}>{kids()}</h4>
    case 'heading-5':
      return <h5 key={key}>{kids()}</h5>
    case 'heading-6':
      return <h6 key={key}>{kids()}</h6>
    case 'unordered-list':
      return <ul key={key}>{kids()}</ul>
    case 'ordered-list':
      return <ol key={key}>{kids()}</ol>
    case 'list-item':
      return <li key={key}>{kids()}</li>
    case 'blockquote':
      return <blockquote key={key}>{kids()}</blockquote>
    case 'hr':
      return <hr key={key} />
    case 'table':
      return (
        <div key={key} className="overflow-x-auto">
          <table>
            <tbody>{kids()}</tbody>
          </table>
        </div>
      )
    case 'table-row':
      return <tr key={key}>{kids()}</tr>
    case 'table-header-cell':
      return <th key={key}>{kids()}</th>
    case 'table-cell':
      return <td key={key}>{kids()}</td>
    case 'hyperlink': {
      const href = safeHref(n.data?.uri)
      if (!href) return <span key={key}>{kids()}</span>
      const external = /^https?:/i.test(href)
      return (
        <a
          key={key}
          href={href}
          data-cta="lp_richtext_link"
          data-cta-location="section"
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {kids()}
        </a>
      )
    }
    case 'entry-hyperlink':
    case 'asset-hyperlink':
    case 'resource-hyperlink':
      // Link target is not resolved; keep the text.
      return <span key={key}>{kids()}</span>
    default:
      // embedded-entry-block, embedded-asset-block, embedded-entry-inline, …: ignored.
      return null
  }
}
