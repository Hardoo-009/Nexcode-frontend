import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';

function ChatMessage({ message, onApplyCode }) {
  const content =
    message.parts?.map((part) => part.text || '').join('\n') || '';

  if (message.role === 'error') {
    return (
      <div
        role="alert"
        className="rounded-[8px] border px-3.5 py-3 text-sm"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--lp-danger) 11%, transparent)',
          borderColor:
            'color-mix(in srgb, var(--lp-danger) 30%, transparent)',
          color: 'var(--lp-danger)',
        }}
      >
        {content}
      </div>
    );
  }

  if (message.role === 'user') {
    return (
      <div className="whitespace-pre-wrap wrap-break-word font-sans text-[14px] leading-[1.6] text-[var(--lp-text)]">
        {content}
      </div>
    );
  }

  if (!content.trim()) {
    return null;
  }

  return (
    <div
      className="font-sans text-[14px] leading-[1.65] text-[var(--lp-text)] wrap-break-word
      [&_h1]:my-3 [&_h1]:font-display [&_h1]:text-[17px] [&_h1]:font-semibold
      [&_h2]:my-2.5 [&_h2]:font-display [&_h2]:text-[15px] [&_h2]:font-semibold
      [&_h3]:my-2 [&_h3]:font-display [&_h3]:text-[14px] [&_h3]:font-semibold
      [&_p]:my-2
      [&_ul]:my-2.5 [&_ul]:list-disc [&_ul]:pl-5
      [&_ol]:my-2.5 [&_ol]:list-decimal [&_ol]:pl-5
      [&_li]:my-1
      [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--lp-warning)] [&_blockquote]:pl-3.5 [&_blockquote]:text-[var(--lp-text-secondary)]
      [&_a]:text-[var(--lp-accent)] [&_a]:underline [&_a:hover]:opacity-80
      [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs
      [&_th]:border-b [&_th]:border-[var(--lp-border)] [&_th]:bg-[var(--lp-surface-elevated)] [&_th]:p-2 [&_th]:text-left [&_th]:font-sans [&_th]:font-semibold
      [&_td]:border-t [&_td]:border-[var(--lp-border)] [&_td]:p-2
    "
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children }) {
            const child = React.Children.toArray(children).find(
              React.isValidElement,
            );

            if (!child) return <pre>{children}</pre>;

            const code = String(child.props.children ?? '').replace(/\n$/, '');

            const className = child.props.className || '';
            const language =
              className.match(/language-([\w+#.-]+)/)?.[1] || 'text';

            return (
              <CodeBlock
                code={code}
                language={language}
                onApply={onApplyCode}
              />
            );
          },

          code({ className, children, ...props }) {
            const isInline = !className;

            if (isInline) {
              return (
                <code
                  style={{ fontVariantLigatures: 'none' }}
                  className="rounded-[4px] border border-[var(--lp-border-well)] bg-[var(--lp-surface-well)] px-1.5 py-0.5 font-mono text-[12.5px] text-[var(--lp-text)]"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <code
                style={{ fontVariantLigatures: 'none' }}
                className={className}
                {...props}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default ChatMessage;
