import React from 'react'

// Page title split into letters so <KineticSection> can animate each one.
const SplitHeading = ({ lines, className = '' }) => {
  const longest = Math.max(1, ...lines.map((l) => l.length))
  let index = 0

  return (
    <h1 className={`display title ${className}`} aria-label={lines.join(' ')} style={{ '--len': longest }}>
      {lines.map((line, l) => {
        if (l > 0) index -= 1 // the next line starts together with the last letter of this one
        return (
          <span key={l} className='title-line' aria-hidden='true'>
            {[...line].map((char, c) => {
              const i = index++
              return char === ' '
                ? <span key={c} className='inline-block w-[.2em]' />
                : <span key={c} className='title-char' style={{ '--i': i }}>{char}</span>
            })}
          </span>
        )
      })}
    </h1>
  )
}

export default SplitHeading
