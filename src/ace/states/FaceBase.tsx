/** Shared radial-gradient def + base circle for every face state.
 *  The gradient id is per-instance (passed in) so multiple Aces on one page
 *  don't collide on a duplicate SVG id. */
export function FaceGradientDef({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient
        id={id}
        cx="0"
        cy="0"
        r="1"
        gradientUnits="userSpaceOnUse"
        gradientTransform="translate(11.1364 8.59091) rotate(58.2414) scale(20.548)"
      >
        <stop stopColor="white" />
        <stop offset="0.705" stopColor="#F9F9F9" />
        <stop offset="1" stopColor="#E0E0E0" />
      </radialGradient>
    </defs>
  )
}

export function FaceCircle({ gradientId }: { gradientId: string }) {
  return <circle cx="14" cy="14" r="14" fill={`url(#${gradientId})`} />
}
