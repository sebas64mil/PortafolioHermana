interface SectionHeadingProps {
  title: string
  description?: string
}

export function SectionHeading({
  title,
  description,
}: SectionHeadingProps) {
  return (
    <header className="section-heading" data-reveal>
      <h2 className="section-heading__title">{title}</h2>
      {description && <p className="section-heading__description">{description}</p>}
    </header>
  )
}
