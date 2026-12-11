import { draftMode } from 'next/headers'

/** Only same-site LP paths (or home) are allowed as the return target. */
function target(raw: FormDataEntryValue | string | null): string {
  const v = typeof raw === 'string' ? raw : ''
  return /^\/lp\/[a-z0-9-]{1,100}$/.test(v) ? v : '/'
}

/**
 * Exit preview: POST from the DraftBanner form (field `redirect`), or with
 * ?redirect=/lp/<slug>. Responds 303 so the browser follows with a GET.
 */
export async function POST(request: Request) {
  const url = new URL(request.url)
  let back = target(url.searchParams.get('redirect'))
  const type = request.headers.get('content-type') ?? ''
  if (type.includes('form')) {
    try {
      const form = await request.formData()
      back = target(form.get('redirect'))
    } catch {
      /* keep query/default target */
    }
  }

  const draft = await draftMode()
  draft.disable()

  return new Response(null, { status: 303, headers: { Location: new URL(back, url.origin).toString() } })
}
