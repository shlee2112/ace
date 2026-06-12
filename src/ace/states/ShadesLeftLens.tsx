export function ShadesLeftLens() {
  return (
    <g>
      {/* Left lens body */}
      <path
        d="M2 5.5C2 5.22386 2.22386 5 2.5 5H11.5C11.7761 5 12 5.22386 12 5.5V6.77778C12 6.77778 12 10 7 10C2 10 2 6.77778 2 6.77778V5.5Z"
        fill="#6333FF"
      />
      {/* White highlight reflections */}
      <path
        d="M6.90089 6.00321C6.31584 6.76749 5.88126 7.59706 5.6271 8.43524"
        stroke="white"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M8.16236 6.64223C7.86983 7.02437 7.65255 7.43915 7.52546 7.85824"
        stroke="white"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </g>
  )
}
