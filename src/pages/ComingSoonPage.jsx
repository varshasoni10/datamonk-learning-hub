import { Link } from 'react-router-dom'

export default function ComingSoonPage({ title, description, milestoneLabel }) {
  return (
    <section className="mx-auto max-w-md py-20 text-center">
      <p className="eyebrow">{milestoneLabel}</p>
      <h2 className="mt-3 text-[32px] font-semibold tracking-[-0.025em] text-[#111111]">
        {title}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[#525252]">{description}</p>
      <Link
        to="/"
        className="mt-7 inline-flex h-10 items-center rounded-full bg-[#111111] px-5 text-[13.5px] font-medium text-white hover:bg-[#2A2A2A]"
      >
        Back to overview
      </Link>
    </section>
  )
}
