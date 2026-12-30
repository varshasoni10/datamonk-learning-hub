import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { GITHUB_BLOB_BASE_URL, RAW_BASE_URL } from '../data/curriculumCatalog.js'

// Resolve relative links or images inside GitHub markdown files.
function resolveRelativeUrl(url, docPath, isImage = false) {
  if (!url) return ''
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('#') ||
    url.startsWith('mailto:') ||
    url.startsWith('data:')
  ) {
    return url
  }

  const baseDir = docPath.includes('/')
    ? docPath.slice(0, docPath.lastIndexOf('/') + 1)
    : ''
  const resolved = new URL(url, `${RAW_BASE_URL}${encodeURI(baseDir)}`)
  if (isImage) return resolved.href

  // Convert raw link back to GitHub blob link for non-image references
  const repoRelPath = resolved.pathname.replace(/^\/datamonk-dev\/elearning\/main\//, '')
  return `${GITHUB_BLOB_BASE_URL}${repoRelPath}${resolved.hash}`
}

// Styled Markdown renderer using react-markdown + GitHub Flavored Markdown.
export default function MarkdownViewer({ content, docPath }) {
  return (
    <div className="markdown-body max-w-none text-slate-800">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url, key) =>
          resolveRelativeUrl(url, docPath, key === 'src')
        }
        components={{
          h1: ({ children }) => (
            <h1 className="mb-5 border-b border-slate-200 pb-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-3 mt-8 border-b border-slate-100 pb-2 text-xl font-semibold tracking-tight text-slate-900">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-6 text-lg font-semibold text-slate-900">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mb-2 mt-5 text-base font-semibold text-slate-800">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="mb-4 text-[15px] leading-7 text-slate-700">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 list-disc space-y-1.5 pl-6 text-[15px] leading-7 text-slate-700">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 list-decimal space-y-1.5 pl-6 text-[15px] leading-7 text-slate-700">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-0.5">{children}</li>,
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith('#') ? undefined : '_blank'}
              rel={href?.startsWith('#') ? undefined : 'noreferrer'}
              className="font-medium text-indigo-600 underline decoration-indigo-200 underline-offset-2 transition hover:text-indigo-800 hover:decoration-indigo-500"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-4 rounded-r-xl border-l-4 border-indigo-400 bg-indigo-50/60 px-4 py-3 text-sm text-slate-700 [&>p:last-child]:mb-0">
              {children}
            </blockquote>
          ),
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className) || String(children).includes('\n')
            if (isBlock) {
              return (
                <code className={`font-mono text-[13px] leading-6 ${className || ''}`} {...props}>
                  {children}
                </code>
              )
            }
            return (
              <code
                className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] font-medium text-indigo-700"
                {...props}
              >
                {children}
              </code>
            )
          },
          pre: ({ children }) => (
            <pre className="my-4 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-4 text-slate-100 shadow-xs">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-slate-200 px-4 py-2.5">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-b border-slate-100 px-4 py-2.5 text-slate-700">
              {children}
            </td>
          ),
          hr: () => <hr className="my-8 border-slate-200" />,
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt || ''}
              loading="lazy"
              className="my-4 max-w-full rounded-xl border border-slate-200 shadow-xs"
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
