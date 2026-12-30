import React from 'react'
import Image from 'next/image'

const HOSTS = ['sanchitpahurkar.s3.us-east-1.amazonaws.com']
if (process.env.NEXT_PUBLIC_SUPABASE_URL) HOSTS.push(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname)

function canOptimize(src) {
  if (src.startsWith('/')) return true
  try {
    return HOSTS.includes(new URL(src).hostname)
  } catch {
    return false
  }
}

// next/image throws for hosts missing from next.config.mjs, but the CMS accepts any image URL.
const CmsImage = ({ src, ...props }) => <Image src={src} unoptimized={!canOptimize(src)} {...props} />

export default CmsImage
