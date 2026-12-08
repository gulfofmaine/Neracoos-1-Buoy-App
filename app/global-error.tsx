"use client"
import * as Sentry from "@sentry/nextjs"
import { useEffect, useRef } from "react"

import { GlobalErrorContent } from "./global-error-content"

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  let eventId = useRef("")

  useEffect(() => {
    eventId.current = Sentry.captureException(error)
  }, [error])

  return (
    <html>
      <body>
        <GlobalErrorContent
          onReport={() => Sentry.showReportDialog({ eventId: eventId.current })}
          onRetry={() => reset()}
        />
      </body>
    </html>
  )
}
