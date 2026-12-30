'use client'

import React, { useState } from 'react'
import ExperienceCard from './ExperienceCard'

const LANE = 56

// Roles with a to-scale timeline above them; the hovered role lights up its bar.
const ExperienceList = ({ items, timeline }) => {
  const [active, setActive] = useState(items[0]?.id)
  const height = 132 + ((timeline?.lanes ?? 1) - 1) * LANE

  return (
    <>
      {timeline && (
        <section aria-label={`Timeline, ${timeline.from} to today, drawn to scale`} className='shell hidden pb-14 desk:block'>
          <div className='relative' style={{ height }}>
            {timeline.ticks.map((tick) => (
              <span key={tick.label} className='absolute top-0 h-full whitespace-nowrap border-l border-line pl-2 font-mono text-[13px] text-mut' style={{ left: `${tick.left}%` }}>
                {tick.label}
              </span>
            ))}
            {timeline.items.map((item, i) => {
              const top = 66 + item.lane * LANE
              const isDot = item.width === 0
              return (
                <React.Fragment key={item.id}>
                  <span
                    className={`time-bar absolute h-3.5 ${item.current ? 'rounded-l-[7px]' : 'rounded-[7px]'} ${active === item.id ? 'on' : ''}`}
                    style={{ left: `${item.left}%`, top, width: isDot ? 14 : `${item.width}%`, animationDelay: `${i * 0.25}s` }}
                  />
                  <span
                    className='wide absolute bg-bg pr-2 text-base'
                    style={isDot ? { left: `calc(${item.left}% + 26px)`, top: top - 6 } : { left: `${item.left}%`, top: top + 22 }}
                  >
                    {item.label}
                  </span>
                  {item.current && (
                    <span className='absolute right-0 bg-bg pl-2 font-mono text-[13px] text-mut' style={{ top: top + 22 }}>Present</span>
                  )}
                </React.Fragment>
              )
            })}
          </div>
        </section>
      )}

      <section aria-label='Roles' className='shell pb-36'>
        <ul className='border-b border-line'>
          {items.map((item) => (
            <ExperienceCard key={item.id} {...item} active={active === item.id} onPick={() => setActive(item.id)} />
          ))}
        </ul>
      </section>
    </>
  )
}

export default ExperienceList
