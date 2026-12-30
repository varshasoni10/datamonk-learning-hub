// Lightweight catalog of learning modules inspected from:
// https://github.com/datamonk-dev/elearning/tree/main/curriculum2
// Keeping real folder names and document counts makes it easy to wire up
// live Markdown loading and topic quizzes in the next milestones.

export const REPO_INFO = {
  name: 'datamonk-dev/elearning',
  branch: 'main',
  rootPath: 'curriculum2',
  url: 'https://github.com/datamonk-dev/elearning/tree/main/curriculum2',
  readmeFile: 'curriculum2/README_FIRST.md',
  totalMarkdownFiles: 179, // 178 module docs + 1 README_FIRST.md
}

export const MODULE_CATEGORIES = [
  'All',
  'Foundations',
  'Engineering',
  'AI & Data',
  'DevOps & Security',
  'Career',
]

export const LEARNING_MODULES = [
  {
    id: '01_foundation',
    number: '01',
    title: 'Foundations',
    category: 'Foundations',
    description:
      'Essential developer environment skills including Linux, Git internals, SQLite, Docker containerization, and cloud computing basics.',
    repoPath: 'curriculum2/01_foundation',
    docCount: 41,
    completedCount: 0,
    estimatedHours: '18 hrs',
    accent: 'indigo',
    topics: ['Linux', 'Git', 'SQLite', 'Docker', 'AWS & Cloud', 'GitHub Submission'],
  },
  {
    id: '02_python_backend',
    number: '02',
    title: 'Python & Backend',
    category: 'Engineering',
    description:
      'Go beneath the surface of Python, build REST APIs with FastAPI, write automated tests, and explore MVT templating with Django.',
    repoPath: 'curriculum2/02_python_backend',
    docCount: 16,
    completedCount: 0,
    estimatedHours: '14 hrs',
    accent: 'emerald',
    topics: ['Python Internals', 'FastAPI', 'Unit Testing', 'Django', 'Capstone Projects'],
  },
  {
    id: '03_data_engg',
    number: '03',
    title: 'Data Engineering',
    category: 'AI & Data',
    description:
      'Build end-to-end data pipelines across DuckDB, PostgreSQL, ClickHouse, Lakehouse, Polars, Airflow, Kafka, and Spark.',
    repoPath: 'curriculum2/03_data_engg',
    docCount: 43,
    completedCount: 0,
    estimatedHours: '26 hrs',
    accent: 'sky',
    topics: ['DuckDB & Postgres', 'ClickHouse', 'Lakehouse', 'ETL & Airflow', 'Kafka & Spark', 'Visualization'],
  },
  {
    id: '04_gen_ai',
    number: '04',
    title: 'Generative AI Foundations',
    category: 'AI & Data',
    description:
      'Structured curriculum outlines covering no-code Gen AI, running off-the-shelf models, vendor fine-tuning, LoRA, and advanced topics.',
    repoPath: 'curriculum2/04_gen_ai',
    docCount: 6,
    completedCount: 0,
    estimatedHours: '6 hrs',
    accent: 'violet',
    topics: ['No-Code Gen AI', 'Off-the-Shelf Models', 'Vendor Fine-Tuning', 'LoRA', 'Advanced Topics'],
  },
  {
    id: '05_cybersecurity',
    number: '05',
    title: 'Cybersecurity',
    category: 'DevOps & Security',
    description:
      'Understand the threat landscape, access control, security networking, network defense, system security, and SecOps practices.',
    repoPath: 'curriculum2/05_cybersecurity',
    docCount: 9,
    completedCount: 0,
    estimatedHours: '8 hrs',
    accent: 'rose',
    topics: ['Threat Landscape', 'Access Control', 'Network Defense', 'System Security', 'SecOps'],
  },
  {
    id: '05_iot',
    number: '05b',
    title: 'Internet of Things (IoT)',
    category: 'Engineering',
    description:
      'Introductory overview and course outline for building connected systems and edge workflows. (Shared 05_ prefix in source repo.)',
    repoPath: 'curriculum2/05_iot',
    docCount: 2,
    completedCount: 0,
    estimatedHours: '2 hrs',
    accent: 'amber',
    topics: ['IoT Introduction', 'Course Outline'],
  },
  {
    id: '07_genai_app',
    number: '07',
    title: 'Gen AI Applications',
    category: 'AI & Data',
    description:
      'Hands-on application engineering with OpenAI APIs, MCP, vector databases, LangChain, Langfuse, LangGraph, and DeepEval.',
    repoPath: 'curriculum2/07_genai_app',
    docCount: 27,
    completedCount: 0,
    estimatedHours: '20 hrs',
    accent: 'cyan',
    topics: ['OpenAI & Tools', 'MCP & VectorDB', 'LangChain', 'Langfuse', 'LangGraph', 'DeepEval'],
  },
  {
    id: '08_devops',
    number: '08',
    title: 'DevOps & Automation',
    category: 'DevOps & Security',
    description:
      'Automate CI/CD pipelines, configuration management, and infrastructure as code with GitHub Actions, Ansible, Jenkins, and Terraform.',
    repoPath: 'curriculum2/08_devops',
    docCount: 28,
    completedCount: 0,
    estimatedHours: '18 hrs',
    accent: 'teal',
    topics: ['GitHub Actions', 'Ansible', 'Jenkins', 'Terraform'],
  },
  {
    id: '99_career_services',
    number: '99',
    title: 'Career Services',
    category: 'Career',
    description:
      'Practical guidance on software engineering roles, crafting strong resumes, networking strategies, job search, and interview prep.',
    repoPath: 'curriculum2/99_career_services',
    docCount: 6,
    completedCount: 0,
    estimatedHours: '4 hrs',
    accent: 'slate',
    topics: ['Engineering Roles', 'Resume Building', 'Networking', 'Job Search', 'Interviews'],
  },
]

export const LEARNING_GUIDELINES = [
  {
    title: 'Practice, don’t just read',
    description: 'Run terminal commands and explore concepts locally as you work through each chapter.',
  },
  {
    title: 'Non-linear exploration',
    description: 'Jump into side topics or mini-projects whenever curiosity strikes.',
  },
  {
    title: 'Cultivate the "why" mindset',
    description: 'Keep notes of every question that comes up so you build deep understanding over rote memory.',
  },
]

export function getTotalModuleDocs() {
  return LEARNING_MODULES.reduce((sum, mod) => sum + mod.docCount, 0)
}
