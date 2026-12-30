'use client'

import React from 'react'
import Markdown from '@/app/components/Markdown'
import { headlineLines } from '@/lib/cms/format'

type Values = Record<string, any>

/* eslint-disable @next/next/no-img-element */

/** Live preview next to the form of a singleton. Always shown on the site's default dark ground. */
export function SinglePreview({ entityKey, values: v, portrait, email }: { entityKey: string; values: Values; portrait: string; email?: string }) {
  return (
    <section aria-label="Live preview" className="min-w-0 flex-1 self-stretch">
      {entityKey === 'hero' && <HeroPreview values={v} portrait={portrait} />}
      {entityKey === 'about' && (
        <div className="dark rounded-[10px] bg-bg p-9 text-fg">
          {v.profile_image_url && <img src={v.profile_image_url} alt="" className="h-[220px] w-[220px] rounded-full object-cover brightness-125" />}
          <div className="display mb-4 mt-5 text-[72px] [overflow-wrap:anywhere]">{v.heading}</div>
          <div className="text-lg text-mut [&_strong]:font-semibold [&_strong]:text-fg"><Markdown text={v.bio_markdown} /></div>
          {v.show_email && email && <p className="mt-5">{email}</p>}
        </div>
      )}
      {entityKey === 'contact' && (
        <div className="dark rounded-[10px] bg-bg px-9 py-10 text-fg">
          <div className="display text-[72px] [overflow-wrap:anywhere] panel:text-[104px]">{v.heading}</div>
          <p className="mb-8 mt-5 max-w-[440px] text-lg text-mut">{v.blurb}</p>
          <div className="wide mb-5 text-[22px]">{v.subheading}</div>
          <span className="inline-flex min-h-12 items-center rounded-3xl bg-fg px-7 font-semibold text-bg">{v.submit_label}</span>
        </div>
      )}
      {entityKey === 'site-settings' && (
        <div className="flex flex-col gap-8 rounded-[10px] bg-sur p-7">
          <div>
            <h2 className="wide mb-3 text-lg">Browser tab</h2>
            <div className="inline-flex max-w-[280px] items-center gap-2.5 rounded-t-[10px] border border-line bg-bg px-[18px] py-3">
              {v.favicon_url && <img src={v.favicon_url} alt="" className="h-4 w-4 flex-none" />}
              <span className="truncate text-sm">{v.site_title}</span>
            </div>
          </div>
          <div>
            <h2 className="wide mb-3 text-lg">Search result</h2>
            <div className="rounded-lg bg-bg p-5">
              <div className="text-xl text-acc">{v.site_title}</div>
              <p className="mt-1.5 text-[15px] text-mut">{v.site_description}</p>
            </div>
          </div>
          <div>
            <h2 className="wide mb-3 text-lg">Navbar brand</h2>
            <div className="wide rounded-lg bg-bg p-5 text-lg">{v.brand_name}</div>
          </div>
        </div>
      )}
    </section>
  )
}

function HeroPreview({ values: v, portrait }: { values: Values; portrait: string }) {
  const lines = headlineLines(v.headline)
  const scale = Math.min(1, 6 / Math.max(1, ...lines.map((l) => l.length)))
  return (
    <div className="dark relative isolate min-h-[520px] overflow-hidden rounded-[10px] bg-black text-white [container-type:inline-size]">
      <img src={portrait} alt="" className="absolute -right-[4cqw] top-0 w-[62cqw] max-w-none brightness-125" />
      <div className="display absolute left-8 right-3 top-[15cqw] !leading-[.82] mix-blend-difference" style={{ fontSize: `${20.5 * scale}cqw` }}>
        {lines.map((line, i) => <div key={i} className="whitespace-nowrap">{line}</div>)}
      </div>
      <div className="absolute bottom-7 left-8">
        <div className="wide text-[28px]">{[v.intro_prefix, v.highlight_name].filter(Boolean).join(' ')}</div>
        <div className="text-mut">{v.role_tags}</div>
      </div>
    </div>
  )
}
