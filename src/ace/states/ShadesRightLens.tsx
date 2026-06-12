/** Mirror of the left lens, offset by +14 on x. */
export function ShadesRightLens() {
  return (
    <g>
      {/* Right lens body */}
      <path
        d="M16 5.5C16 5.22386 16.2239 5 16.5 5H25.5C25.7761 5 26 5.22386 26 5.5V6.77778C26 6.77778 26 10 21 10C16 10 16 6.77778 16 6.77778V5.5Z"
        fill="#6333FF"
      />
      {/* White highlight reflections */}
      <path
        d="M20.9009 6.00321C20.3158 6.76749 19.8813 7.59706 19.6271 8.43524"
        stroke="white"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M22.1624 6.64223C21.8698 7.02437 21.6526 7.43915 21.5255 7.85824"
        stroke="white"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </g>
  )
}
