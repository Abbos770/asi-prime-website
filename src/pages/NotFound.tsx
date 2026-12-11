import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { CornBall } from '../components/decor/pieces';
import { useI18n } from '../i18n/I18nProvider';
import { useSeo } from '../hooks/useSeo';

export default function NotFound() {
  const { t } = useI18n();
  useSeo({ title: t.meta.notFoundTitle, description: t.notFound.text, path: window.location.pathname });
  return (
    <section className="notfound">
      <meta name="robots" content="noindex" />
      <div className="container notfound__inner">
        <div className="notfound__balls" aria-hidden="true">
          <CornBall tone="chocolate" />
          <CornBall tone="caramel" />
          <CornBall tone="strawberry" />
        </div>
        <p className="notfound__code">404</p>
        <h1>{t.notFound.title}</h1>
        <p>{t.notFound.text}</p>
        <Link to="/" className="btn btn--gold">
          <Icon name="arrowLeft" size={18} /> {t.notFound.home}
        </Link>
      </div>
    </section>
  );
}
