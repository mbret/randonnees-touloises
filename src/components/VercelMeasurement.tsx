'use client'

import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import React from 'react'

/** The sign-in link carries a token that opens the member space. */
const withoutToken = <T extends { url: string }>(event: T): T => {
  const url = new URL(event.url)
  url.searchParams.delete('token')

  return { ...event, url: url.toString() }
}

export const VercelMeasurement: React.FC = () => (
  <>
    <Analytics beforeSend={withoutToken} />
    <SpeedInsights beforeSend={withoutToken} />
  </>
)
