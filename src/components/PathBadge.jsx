import {
  BookOpen,
  Briefcase,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Network,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

const BADGE_META = {
  '01_foundation': {
    label: 'FOUNDATIONS',
    ringColor: '#CE973E',
    innerBg: '#FBF6EC',
    iconColor: '#A9792B',
    Icon: BookOpen,
  },
  '02_python_backend': {
    label: 'PYTHON & BACKEND',
    ringColor: '#111827',
    innerBg: '#F3F4F6',
    iconColor: '#111827',
    Icon: Code2,
  },
  '03_data_engg': {
    label: 'DATA ENGINEERING',
    ringColor: '#C58B32',
    innerBg: '#FAF5EB',
    iconColor: '#9C6D24',
    Icon: Database,
  },
  '04_gen_ai': {
    label: 'GENERATIVE AI',
    ringColor: '#B47F2A',
    innerBg: '#FBF6EC',
    iconColor: '#8F6420',
    Icon: Sparkles,
  },
  '05_cybersecurity': {
    label: 'CYBERSECURITY',
    ringColor: '#4B5563',
    innerBg: '#F3F4F6',
    iconColor: '#374151',
    Icon: ShieldCheck,
  },
  '05_iot': {
    label: 'CONNECTED IOT',
    ringColor: '#1F2937',
    innerBg: '#F3F4F6',
    iconColor: '#1F2937',
    Icon: Cpu,
  },
  '07_genai_app': {
    label: 'GEN AI APPS',
    ringColor: '#111827',
    innerBg: '#F3F4F6',
    iconColor: '#1F2937',
    Icon: Network,
  },
  '08_devops': {
    label: 'DEVOPS & CI/CD',
    ringColor: '#CE973E',
    innerBg: '#FBF6EC',
    iconColor: '#A9792B',
    Icon: GitBranch,
  },
  '99_career_services': {
    label: 'CAREER PREP',
    ringColor: '#6B7280',
    innerBg: '#F3F4F6',
    iconColor: '#374151',
    Icon: Briefcase,
  },
}

// 96x96 circular line-art badge inspired by The Odin Project's path emblems.
export default function PathBadge({ moduleId, size = 96 }) {
  const meta = BADGE_META[moduleId] || BADGE_META['01_foundation']
  const { Icon, label, ringColor, innerBg, iconColor } = meta
  const arcId = `path-badge-arc-${moduleId}`

  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="h-full w-full">
        <defs>
          <path
            id={arcId}
            d="M 18,60 A 42,42 0 1,1 102,60"
            fill="none"
          />
        </defs>

        {/* Outer crisp ring */}
        <circle
          cx="60"
          cy="60"
          r="56"
          fill="#FFFFFF"
          stroke={ringColor}
          strokeWidth="2.5"
        />
        {/* Inner tinted disc */}
        <circle
          cx="60"
          cy="60"
          r="48"
          fill={innerBg}
          stroke={ringColor}
          strokeWidth="1"
          strokeOpacity="0.45"
        />
        {/* Subtle bottom accent dot */}
        <circle cx="60" cy="103" r="2.2" fill={ringColor} opacity="0.7" />
        {/* Curved uppercase label along top arc */}
        <text
          fill={iconColor}
          fontSize="7.5"
          fontWeight="700"
          letterSpacing="1.6"
        >
          <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
            {label}
          </textPath>
        </text>
      </svg>

      {/* Center crisp icon */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-2">
        <Icon
          className="h-8 w-8"
          style={{ color: iconColor }}
          strokeWidth={1.65}
        />
      </div>
    </div>
  )
}
