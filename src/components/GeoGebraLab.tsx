import { useEffect, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
// @ts-ignore -- CSS Modules 由构建器解析，本文件不引入全局 *.module.css 声明
import shell from './lab/lab.module.css';
// @ts-ignore -- CSS Modules 由构建器解析，本文件不引入全局 *.module.css 声明
import styles from './GeoGebraLab.module.css';

type Status = 'loading' | 'ready' | 'error';
type GGBConstructor = new (params: Record<string, unknown>) => { inject: (id: string) => void };

const HOST_ID = 'geogebra3d-lab';
const DEPLOY_URL = 'https://www.geogebra.org/apps/deployggb.js';

export default function GeoGebraLab() {
  const [status, setStatus] = useState<Status>('loading');
  const [message, setMessage] = useState('正在准备 GeoGebra 3D…');
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    const launch = () => {
      if (cancelled) return;
      const GGB = (window as unknown as { GGBApplet?: GGBConstructor }).GGBApplet;
      if (!GGB) {
        setStatus('error');
        setMessage('GeoGebra 脚本未能加载，请检查网络，或使用下方站内实验台。');
        return;
      }
      try {
        const applet = new GGB({
          appName: '3d',
          width: '100%',
          height: 480,
          showToolBar: true,
          showAlgebraInput: true,
          showMenuBar: true,
          appletOnLoad: () => {
            if (!cancelled) {
              setStatus('ready');
              setMessage('GeoGebra 3D 已就绪。在左侧输入曲面与命令即可开始。');
            }
          },
        });
        applet.inject(HOST_ID);
      } catch {
        setStatus('error');
        setMessage('GeoGebra 3D 启动失败，请改用下方站内实验台。');
      }
    };

    if ((window as unknown as { GGBApplet?: unknown }).GGBApplet) {
      launch();
      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement('script');
    script.src = DEPLOY_URL;
    script.async = true;
    script.onload = launch;
    script.onerror = () => {
      if (!cancelled) {
        setStatus('error');
        setMessage('无法连接 GeoGebra 服务器（需要联网），请改用下方站内实验台。');
      }
    };
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, []);

  const statusClass = status === 'ready' ? styles.ok : status === 'error' ? styles.bad : '';

  return (
    <section className={shell.lab} aria-label="GeoGebra 3D 工坊">
      <header className={shell.head}>
        <div className={shell.kicker}>INTERACTIVE · 3D 工坊</div>
        <h3 className={shell.title}>GeoGebra 3D 工坊</h3>
        <p className={shell.subtitle}>
          输入函数、放平面、切曲线——亲手搭一遍偏导数的几何画面。
        </p>
      </header>

      <div className={shell.body}>
        <p className={`${styles.status} ${statusClass}`} role="status">
          <i className={styles.bulb} aria-hidden="true" />
          <span>{message}</span>
        </p>

        <div className={styles.hostWrap}>
          <div id={HOST_ID} className={styles.host} ref={hostRef} />
        </div>

        <p className={`${shell.note} ${styles.noteText}`}>
          GeoGebra 需要联网加载。如果长时间停在“正在准备”，通常是网络被拦截；
          下面的站内实验台完全离线可用。
        </p>
        <p className={styles.links}>
          <Link className={styles.link} to="/docs/slice">
            切片实验台
          </Link>
          <Link className={styles.link} to="/docs/geometry">
            曲面转台
          </Link>
          <Link className={styles.link} to="/docs/gradient">
            梯度罗盘
          </Link>
        </p>
        <p className={styles.credit}>
          Made with{' '}
          <a href="https://www.geogebra.org" target="_blank" rel="noreferrer">
            GeoGebra
          </a>
          ® · 仅限非商业使用
        </p>
      </div>
    </section>
  );
}
