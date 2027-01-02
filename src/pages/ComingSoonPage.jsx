import { Link } from 'react-router-dom'

export default function ComingSoonPage({ title, description, milestoneLabel }) {
  return (
    <section className="mx-auto max-w-md py-20 text-center">
      <p className="eyebrow">{milestoneLabel}</p>
      <h2 className="mt-3 text-3xl font-semibold text-gray-800">{title}</h2>
      <p className="mt-3 text-base leading-relaxed text-gray-500">{description}</p>
      <Link to="/paths" className="odin-btn odin-btn-primary mt-7">
        Back to All Paths
      </Link>
    </section>
  )
}
