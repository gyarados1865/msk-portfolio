import { profile } from '../data/public'

/** The owner's uploaded photo, or the original portrait. */
export function Portrait({ priority = false }: { priority?: boolean }) {
  return (
    <div className="portrait-frame">
      <div className="portrait-glow" />
      <img
        {...(profile.photo
          ? { src: profile.photo }
          : {
              src: '/images/profile-cutout-640.webp',
              srcSet:
                '/images/profile-cutout-400.webp 400w, /images/profile-cutout-640.webp 640w, /images/profile-cutout-900.webp 900w',
              sizes: '(max-width: 800px) 350px, 480px',
              width: 1183,
              height: 1330,
            })}
        fetchPriority={priority ? 'high' : undefined}
        alt="Portrait of Muhammad Sibtain Khan"
      />
    </div>
  )
}
