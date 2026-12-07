import React, { useMemo } from 'react';
import katex from 'katex';

/**
 * TeX：把一个纯 LaTeX 字符串（不含 $…$）用 KaTeX 排版。
 * 用于实验台里本来就以 LaTeX 存储的 tex 字段。
 */
type Props = {
  tex: string;
  display?: boolean;
  className?: string;
};

export default function TeX({ tex, display = false, className }: Props): React.ReactElement {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        throwOnError: false,
        displayMode: display,
        output: 'htmlAndMathml',
        errorColor: '#dc2626',
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
