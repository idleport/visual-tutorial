import React, { useMemo } from 'react';
import katex from 'katex';

/**
 * MathText 把「混合文本」渲染成 React 节点：
 *  - `$...$` / `$$...$$` 片段交给 KaTeX 排版；
 *  - 纯文本里的遗留数学记法（f_x、e^{x²+y²}）先还原成 TeX，再交给 KaTeX，
 *    与正文公式保持同一套排版。
 *
 * 词边界保护：上下标只在「基字符前面不是字母/数字」时转换，
 * 因此 sort_values、set_title 这类代码标识符不会被误改。
 */
type Props = {
  text: string;
  className?: string;
};

const MATH_SPLIT = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;
const SHORTHAND_SRC =
  '(?<![A-Za-z0-9])([A-Za-z])_(\\{[^}]*\\}|[A-Za-z0-9]+)' +
  '|(?<![A-Za-z0-9])([A-Za-z0-9])\\^(\\{[^}]*\\}|[A-Za-z0-9])';

const SUP_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '-', 'ⁿ': 'n', 'ⁱ': 'i',
};

/** 把指数组里的 Unicode 上标（x²+y²）转成 TeX（x^2+y^2）。 */
function supToTex(s: string): string {
  return s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱ]/g, (c) => '^' + (SUP_MAP[c] ?? c));
}

function stripBraces(token: string): string {
  if (token.startsWith('{') && token.endsWith('}')) return token.slice(1, -1);
  return token;
}

function renderTex(tex: string, key: string): React.ReactNode {
  let html = '';
  try {
    html = katex.renderToString(tex, {
      throwOnError: false,
      displayMode: false,
      output: 'htmlAndMathml',
      errorColor: '#dc2626',
    });
  } catch {
    return <React.Fragment key={key}>{tex}</React.Fragment>;
  }
  return (
    <span key={key} className="math-inline" dangerouslySetInnerHTML={{ __html: html }} />
  );
}

function renderPlain(segment: string, keyPrefix: string): React.ReactNode[] {
  if (!segment) return [];
  const re = new RegExp(SHORTHAND_SRC, 'g');
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(segment)) !== null) {
    if (m.index > last) nodes.push(segment.slice(last, m.index));
    if (m[1] !== undefined) {
      // 下标：base_{group}
      const tex = `${m[1]}_{${stripBraces(m[2])}}`;
      nodes.push(renderTex(tex, `sub-${keyPrefix}-${n++}`));
    } else {
      // 上标：base^{group}，组内 Unicode 上标先转 TeX
      const tex = `${m[3]}^{${supToTex(stripBraces(m[4]))}}`;
      nodes.push(renderTex(tex, `sup-${keyPrefix}-${n++}`));
    }
    last = m.index + m[0].length;
  }
  if (last < segment.length) nodes.push(segment.slice(last));
  return nodes;
}

export default function MathText({ text, className }: Props): React.ReactElement {
  const nodes = useMemo(() => {
    if (!text) return null;
    const parts = text.split(MATH_SPLIT);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        const block = part.startsWith('$$');
        const tex = block ? part.slice(2, -2) : part.slice(1, -1);
        let html = '';
        try {
          html = katex.renderToString(tex, {
            throwOnError: false,
            displayMode: block,
            output: 'htmlAndMathml',
            errorColor: '#dc2626',
          });
        } catch {
          html = `<code>${tex}</code>`;
        }
        return (
          <span
            key={`math-${index}`}
            className={block ? 'math-display' : 'math-inline'}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }
      return (
        <React.Fragment key={`text-${index}`}>
          {renderPlain(part, String(index))}
        </React.Fragment>
      );
    });
  }, [text]);

  return <span className={className}>{nodes}</span>;
}
