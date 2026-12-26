import { useState, type ReactNode } from 'react'

/** Files that failed one time. The page does not request them again. */
const missing = new Set<string>()

interface Props {
  src: string
  alt: string
  className?: string
  placeholder: ReactNode
}

/** Shows the image file, or the SVG placeholder when the file is missing. */
export function SmartImage({ src, alt, className, placeholder }: Props) {
  const [failedSrc, setFailedSrc] = useState(missing.has(src) ? src : null)

  if (failedSrc === src) {
    return (
      <span role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={!alt} className={`block ${className ?? ''}`}>
        {placeholder}
      </span>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`block ${className ?? ''}`}
      onError={() => {
        missing.add(src)
        setFailedSrc(src)
      }}
    />
  )
}
