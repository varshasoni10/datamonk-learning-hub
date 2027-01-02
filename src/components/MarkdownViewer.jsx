import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Check, Copy } from 'lucide-react'
import { GITHUB_BLOB_BASE_URL, RAW_BASE_URL } from '../data/curriculumCatalog.js'
import { slugifyHeading } from '../utils/assessmentMeta.js'

const KEYWORDS = new Set([
  'import', 'from', 'export', 'default', 'const', 'let', 'var', 'function', 'return',
  'if', 'else', 'elif', 'for', 'while', 'try', 'except', 'catch', 'finally', 'class',
  'def', 'async', 'await', 'new', 'true', 'false', 'True', 'False', 'None', 'null',
  'undefined', 'SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'CREATE', 'TABLE',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'LIMIT', 'JOIN', 'LEFT', 'RIGHT', 'ON', 'AS',
  'AND', 'OR', 'NOT', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'RUN', 'COPY',
  'WORKDIR', 'CMD', 'ENTRYPOINT', 'EXPOSE', 'ENV', 'pip', 'git', 'docker', 'sudo',
  'apt', 'cd', 'ls', 'mkdir', 'rm', 'cp', 'mv', 'grep', 'chmod', 'cat', 'echo', 'python', 'python3',
])

function highlightLine(line) {
  const tokens = []
  const pattern = /(#.*$|\/\/.*$|"[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|--[A-Za-z0-9-]+|-[a-zA-Z]+)/g
  let lastIndex = 0
  let match

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index), type: 'plain' })
    }
    const word = match[0]
    if (word.startsWith('#') || word.startsWith('//')) tokens.push({ text: word, type: 'comment' })
    else if (word.startsWith('"') || word.startsWith("'")) tokens.push({ text: word, type: 'string' })
    else if (/^\d/.test(word)) tokens.push({ text: word, type: 'number' })
    else if (word.startsWith('-')) tokens.push({ text: word, type: 'flag' })
    else if (KEYWORDS.has(word)) tokens.push({ text: word, type: 'keyword' })
    else tokens.push({ text: word, type: 'plain' })
    lastIndex = pattern.lastIndex
  }
  if (lastIndex < line.length) tokens.push({ text: line.slice(lastIndex), type: 'plain' })
  return tokens
}

const TOKEN_CLASSES = {
  comment: 'text-[#9CA3AF] italic',
  string: 'text-[#111827]',
  number: 'text-[#B45309]',
  flag: 'text-[#1D4ED8]',
  keyword: 'text-[#111827] font-medium',
  plain: 'text-[#1F2937]',
}

function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false)
  const lines = code.replace(/\n$/, '').split('\n')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard errors
    }
  }

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F9FAFB]">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
          {language || 'shell'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[#4B5563] transition hover:bg-[#E5E7EB] hover:text-[#1F2937]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#111827]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
        <code>
          {lines.map((line, idx) => (
            <div key={idx} className="whitespace-pre">
              {highlightLine(line).map((tok, tIdx) => (
                <span key={tIdx} className={TOKEN_CLASSES[tok.type]}>
                  {tok.text}
                </span>
              ))}
              {line.length === 0 ? '\n' : null}
            </div>
          ))}
        </code>
      </pre>
    </div>
  )
}

function getNodeText(children) {
  if (typeof children === 'string') return children
  if (Array.isArray(children)) return children.map(getNodeText).join('')
  if (children?.props?.children) return getNodeText(children.props.children)
  return ''
}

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
  const repoRelPath = resolved.pathname.replace(/^\/datamonk-dev\/elearning\/main\//, '')
  return `${GITHUB_BLOB_BASE_URL}${repoRelPath}${resolved.hash}`
}

// GitBook-clean Markdown typography with airy spacing and soft light code blocks.
export default function MarkdownViewer({ content, docPath }) {
  return (
    <div className="max-w-none break-words text-[#1F2937]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url, key) => resolveRelativeUrl(url, docPath, key === 'src')}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-5 text-[26px] font-semibold leading-[1.18] tracking-[-0.03em] text-[#1F2937] sm:mb-6 sm:text-[32px]">
              {children}
            </h1>
          ),
          h2: ({ children }) => {
            const id = slugifyHeading(getNodeText(children))
            return (
              <h2
                id={id}
                className="mb-3 mt-8 scroll-mt-24 text-[20px] font-semibold tracking-[-0.02em] text-[#1F2937] sm:mt-10 sm:text-[22px]"
              >
                {children}
              </h2>
            )
          },
          h3: ({ children }) => {
            const id = slugifyHeading(getNodeText(children))
            return (
              <h3
                id={id}
                className="mb-2 mt-7 scroll-mt-24 text-[17px] font-semibold tracking-[-0.01em] text-[#1F2937]"
              >
                {children}
              </h3>
            )
          },
          h4: ({ children }) => (
            <h4 className="mb-2 mt-5 text-[15px] font-semibold text-[#262626]">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="mb-4 text-[15px] leading-[1.7] text-[#374151]">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 list-disc space-y-1.5 pl-5 text-[15px] leading-[1.7] text-[#374151]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 list-decimal space-y-1.5 pl-5 text-[15px] leading-[1.7] text-[#374151]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-0.5">{children}</li>,
          a: ({ href, children }) => (
            <a
              href={href}
              target={href?.startsWith('#') ? undefined : '_blank'}
              rel={href?.startsWith('#') ? undefined : 'noreferrer'}
              className="break-words font-medium text-[#111827] underline decoration-[#D1D5DB] underline-offset-2 transition hover:decoration-[#111827]"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-5 rounded-r-lg border-l-2 border-[#111827] bg-[#F3F4F6]/60 px-4 py-3 text-[14.5px] text-[#4B5563] [&>p:last-child]:mb-0">
              {children}
            </blockquote>
          ),
          pre: ({ children }) => {
            const codeChild = Array.isArray(children) ? children[0] : children
            const className = codeChild?.props?.className || ''
            const langMatch = className.match(/language-([\w-]+)/)
            const rawCode = String(codeChild?.props?.children || '')
            return <CodeBlock code={rawCode} language={langMatch?.[1] || ''} />
          },
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className) || String(children).includes('\n')
            if (isBlock) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              )
            }
            return (
              <code
                className="rounded-md bg-[#F3F4F6] px-1.5 py-0.5 font-mono text-[13px] text-[#1F2937]"
                {...props}
              >
                {children}
              </code>
            )
          },
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-xl border border-[#E5E7EB]">
              <table className="w-full border-collapse text-left text-[13.5px]">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#F9FAFB] text-[11.5px] font-semibold uppercase tracking-wide text-[#6B7280]">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-[#E5E7EB] px-4 py-2.5">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-b border-[#E5E7EB] px-4 py-2.5 text-[#374151]">
              {children}
            </td>
          ),
          hr: () => <hr className="my-10 border-[#E5E7EB]" />,
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt || ''}
              loading="lazy"
              className="my-5 max-w-full rounded-xl border border-[#E5E7EB]"
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
