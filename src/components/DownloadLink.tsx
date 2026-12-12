import type {ReactNode} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

/**
 * 指向 static/ 下可下载文件的链接。
 *
 * 站点部署在子路径（baseUrl: /visual-tutorial/），裸 <a href="/downloads/...">
 * 会绕到域名根而 404，所以静态资源链接必须过 useBaseUrl。
 */
type Props = {
  /** 相对 static/ 的路径，例如 downloads/logisim/FullAdder.circ */
  file: string;
  children: ReactNode;
};

export default function DownloadLink({file, children}: Props) {
  const href = useBaseUrl(`/${file}`);
  return (
    <a href={href} download>
      {children}
    </a>
  );
}
