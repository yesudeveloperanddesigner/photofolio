'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import React, { useRef } from 'react'

import type { FilmReelBlock as FilmReelBlockProps, Video } from '@/payload-types'

import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

gsap.registerPlugin(useGSAP, ScrollTrigger)

type Props = FilmReelBlockProps & {
  className?: string
}

type ResolvedClip = {
  id?: null | number | string
  label?: null | string
  meta?: null | string
  src: string
}

// A single sprocket hole, tiled down both edges of the portrait film strip.
const SPROCKET_HOLES =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='40' viewBox='0 0 28 40'%3E%3Crect x='6' y='6' width='16' height='28' rx='5' fill='%23f2efe6' fill-opacity='0.72'/%3E%3C/svg%3E\")"

// Fractal noise tile used as the projected film grain.
const FILM_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")"

export const FilmReelBlock: React.FC<Props> = ({
  className,
  eyebrow,
  heading,
  description,
  videos,
}) => {
  const root = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  const clips = (videos || [])
    .map((clip): ResolvedClip | null => {
      if (!clip) return null

      // Prefer the Videos library upload; fall back to the external URL.
      const media = clip.media && typeof clip.media === 'object' ? (clip.media as Video) : null
      const src = media?.url ? getMediaUrl(media.url) : clip.url

      if (!src) return null

      return { id: clip.id, label: clip.label, meta: clip.meta, src }
    })
    .filter((clip): clip is ResolvedClip => Boolean(clip))

  useGSAP(
    () => {
      const section = root.current
      const grid = gridRef.current
      const filmWindow = windowRef.current
      const track = trackRef.current
      if (!section || !grid || !filmWindow || !track) return

      const clipEls = gsap.utils.toArray<HTMLVideoElement>('[data-clip]', section)
      const frameEls = gsap.utils.toArray<HTMLElement>('[data-frame]', track)

      const centerOf = (el: HTMLElement) => el.offsetTop + el.offsetHeight / 2

      // Thread the strip so the first frame starts centred in the projector
      // window and the last frame ends centred, letting every clip take its turn.
      const startY = () =>
        frameEls[0] ? filmWindow.clientHeight / 2 - centerOf(frameEls[0]) : 0
      const endY = () =>
        frameEls[frameEls.length - 1]
          ? filmWindow.clientHeight / 2 - centerOf(frameEls[frameEls.length - 1])
          : -Math.max(0, track.offsetHeight - filmWindow.clientHeight)
      const travel = () => Math.max(0, startY() - endY())

      // Keep pin distances stable when mobile browser chrome shows/hides.
      ScrollTrigger.config({ ignoreMobileResize: true })

      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: reduce)', () => {
        clipEls.forEach((clip) => clip.pause())
      })

      let activeIndex = -1
      let playTimer: number | undefined
      let isWindowVisible = false

      const clearPlayTimer = () => {
        if (playTimer !== undefined) window.clearTimeout(playTimer)
        playTimer = undefined
      }

      const pauseAll = () => {
        clearPlayTimer()
        activeIndex = -1
        clipEls.forEach((clip) => {
          clip.pause()
          clip.classList.add('grayscale')
          clip.style.opacity = ''
        })
      }

      // Cheap pause during fast swipes (no style churn).
      const pauseVideosOnly = () => {
        clearPlayTimer()
        if (activeIndex === -1) return
        activeIndex = -1
        clipEls.forEach((clip) => clip.pause())
      }

      const setActive = (index: number, mobile: boolean) => {
        if (index === activeIndex) return
        activeIndex = index
        clipEls.forEach((clip, i) => {
          if (i !== index) {
            clip.pause()
            if (mobile) {
              clip.classList.remove('grayscale')
              clip.style.opacity = '0.55'
            } else {
              clip.classList.add('grayscale')
              clip.style.opacity = ''
            }
            return
          }
          clip.classList.remove('grayscale')
          clip.style.opacity = mobile ? '1' : ''
          clip.muted = true
          clip.preload = 'metadata'
          const started = clip.play()
          if (started) started.catch((error: DOMException) => {
            if (error?.name === 'AbortError') return
          })
        })
      }

      // Warm metadata so clips are ready when the section is reached.
      const warmVideos = () => {
        clipEls.forEach((clip) => {
          if (clip.preload === 'none') clip.preload = 'metadata'
        })
      }

      const indexFromProgress = (progress: number) => {
        const max = Math.max(0, clipEls.length - 1)
        return Math.min(max, Math.max(0, Math.round(progress * max)))
      }

      const build = (mobile: boolean) => {
        if (travel() < 64 || clipEls.length === 0) return

        const activate = (index: number) => setActive(index, mobile)
        const scheduleActivate = (index: number) => {
          clearPlayTimer()
          playTimer = window.setTimeout(() => activate(index), mobile ? 120 : 0)
        }

        const st = ScrollTrigger.create({
          animation: gsap.fromTo(track, { y: startY }, { y: endY, ease: 'none', overwrite: 'auto' }),
          anticipatePin: mobile ? 0 : 1,
          // Mobile releases right after the last frame; desktop gets a bit more room.
          end: () => '+=' + (mobile ? Math.max(travel(), window.innerHeight * 0.6) : Math.max(travel(), window.innerHeight)),
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            warmVideos()
            activate(indexFromProgress(self.progress))
          },
          onUpdate: (self) => {
            const idx = indexFromProgress(self.progress)
            if (mobile) {
              // Pause decoding during fast swipes, but always schedule playback so
              // the current frame starts once scrolling settles (even if no more
              // scroll updates fire).
              if (Math.abs(self.getVelocity()) > 350) pauseVideosOnly()
              scheduleActivate(idx)
            } else {
              activate(idx)
            }
          },
          // Pin the projector window on mobile so the reel is the foreground focus;
          // pin the whole grid on desktop to keep the layout aligned.
          pin: mobile ? filmWindow : grid,
          scrub: mobile ? true : 0.8,
          start: 'center center',
          trigger: filmWindow,
        })

        // Initial sync.
        warmVideos()
        activate(indexFromProgress(st.progress))

        return () => {
          clearPlayTimer()
        }
      }

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Only decode/play clips while the projector is on screen.
        const visibility = ScrollTrigger.create({
          end: 'bottom 10%',
          onToggle: (self) => {
            isWindowVisible = self.isActive
            if (self.isActive) warmVideos()
            else pauseAll()
          },
          start: 'top 90%',
          trigger: filmWindow,
        })
        isWindowVisible = visibility.isActive
        if (isWindowVisible) warmVideos()

        // Projector flicker (desktop only) — skip on small screens to reduce paint.
        const grain = section.querySelector<HTMLElement>('[data-grain]')
        let grainTween: gsap.core.Tween | undefined
        if (grain && window.innerWidth >= 1024) {
          grainTween = gsap.to(grain, {
            backgroundPosition: '0px 180px',
            duration: 1.1,
            ease: 'steps(3)',
            repeat: -1,
          })
        }

        // Right-hand column copy reveals as the section scrolls in.
        gsap.from('[data-reveal]', {
          autoAlpha: 0,
          duration: 0.9,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { once: true, start: 'top 82%', trigger: section },
          y: 28,
        })

        return () => {
          grainTween?.kill()
          pauseAll()
        }
      })

      // Desktop: pinned film reel (grid). Mobile: pinned projector window so
      // swiping goes through every frame before the page continues.
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => build(false))
      mm.add('(prefers-reduced-motion: no-preference) and (max-width: 1023px)', () => build(true))

      return () => mm.revert()
    },
    { scope: root },
  )

  if (clips.length === 0) return null

  const total = String(clips.length).padStart(2, '0')

  return (
    <section
      className={cn('relative border-t border-border bg-background py-24 md:py-32', className)}
      ref={root}
    >
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16" ref={gridRef}>
          <div className="lg:col-span-6">
            <div className="relative mx-auto w-full max-w-[560px]">
              {/* Soft, out-of-focus halo so the film frame sits on a blurred backdrop. */}
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-5 rounded-[2.5rem] bg-black/15 blur-3xl"
              />

              {/* One old 35mm film frame: translucent black film base, sprocket
                  holes down both edges, and a softly blurred see-through backing. */}
              <div
                className="relative aspect-[3/4] w-full overflow-hidden rounded-[8px] bg-neutral-950/30 shadow-[0_30px_70px_-25px_rgba(0,0,0,0.4)] ring-1 ring-white/10 backdrop-blur-sm"
                ref={windowRef}
              >
                {/* The film strip: frames threaded vertically between the side sprocket rails. */}
                <div
                  className="absolute inset-x-0 top-0 flex flex-col gap-5 px-[13%] py-10 md:gap-6"
                  data-film-track
                  ref={trackRef}
                >
                  {clips.map((clip, index) => (
                    <figure
                      className="relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-[2px] bg-black/15 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
                      data-frame
                      key={clip.id ?? index}
                    >
                      <video
                        className="h-full w-full object-cover grayscale transition-[filter] duration-700 ease-out max-lg:transition-none max-lg:[filter:none]"
                        data-clip
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        src={clip.src}
                      />
                      <span className="pointer-events-none absolute bottom-2 left-2 rounded-[2px] bg-black/45 px-1.5 py-0.5 text-[0.55rem] tabular-nums tracking-[0.25em] text-white/80">
                        {String(index + 1).padStart(2, '0')} / {total}
                      </span>
                    </figure>
                  ))}
                </div>

                {/* Sprocket rails down both edges of the portrait film strip. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-[3.5%] z-10 w-[7%]"
                  style={{
                    backgroundImage: SPROCKET_HOLES,
                    backgroundPosition: 'center',
                    backgroundRepeat: 'repeat-y',
                    backgroundSize: '100% 40px',
                  }}
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 right-[3.5%] z-10 w-[7%]"
                  style={{
                    backgroundImage: SPROCKET_HOLES,
                    backgroundPosition: 'center',
                    backgroundRepeat: 'repeat-y',
                    backgroundSize: '100% 40px',
                  }}
                />

                {/* Old-film grain and a gentle vignette over the frame. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_40px_rgba(0,0,0,0.14)]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-20 opacity-[0.06] mix-blend-overlay max-lg:hidden"
                  data-grain
                  style={{ backgroundImage: FILM_GRAIN, backgroundSize: '180px 180px' }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8">
            {eyebrow && (
              <p
                className="text-[0.7rem] uppercase tracking-[0.4em] text-muted-foreground"
                data-reveal
              >
                {eyebrow}
              </p>
            )}

            {heading && (
              <h2
                className="text-[clamp(1.9rem,4.6vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.03em]"
                data-reveal
              >
                {heading}
              </h2>
            )}

            {description && (
              <p
                className="max-w-[52ch] text-base leading-relaxed text-muted-foreground md:text-lg"
                data-reveal
              >
                {description}
              </p>
            )}

            <ul className="mt-2 border-t border-border" data-reveal>
              {clips.map((clip, index) => (
                <li
                  className="flex items-baseline justify-between gap-4 border-b border-border py-3"
                  key={clip.id ?? index}
                >
                  <span className="text-sm text-foreground">
                    {clip.label || `Frame ${String(index + 1).padStart(2, '0')}`}
                  </span>
                  {clip.meta && (
                    <span className="text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground">
                      {clip.meta}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
