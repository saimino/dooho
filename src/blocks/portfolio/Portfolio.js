import React, { useState } from 'react';
import { useT } from '../../i18n/Prefs';

const Html = ({tag: Tag, html, ...rest}) => <Tag {...rest} dangerouslySetInnerHTML={{__html: html}} />;

// a block inside a step: text, sub heading, list, figure or table
const Block = ({b}) => {
    if (typeof b === 'string') return <Html tag="p" html={b} />;
    if (b.sub) return <p className="case-sub">{b.sub}</p>;
    if (b.list) return <ul className="star-list">{b.list.map((x, i) => <Html tag="li" key={i} html={x} />)}</ul>;
    if (b.figure) {
        const src = process.env.PUBLIC_URL + '/assets/img/projects/' + b.figure.img;
        return (
            <figure className={'case-figure' + (b.figure.wide ? ' wide' : '')}>
                <a href={src} target="_blank" rel="noopener noreferrer">
                    <img src={src} alt={b.figure.alt} />
                </a>
                <Html tag="figcaption" html={b.figure.caption} />
            </figure>
        );
    }
    return (
        <div className="case-table">
            <div className="case-table-scroll">
                <table>
                    <thead><tr>{b.table.head.map((x, i) => <th key={i}>{x}</th>)}</tr></thead>
                    <tbody>
                        {b.table.rows.map((r, i) => (
                            <tr key={i}>{r.map((x, k) => <Html tag="td" key={k} html={x} />)}</tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {b.table.note && <p className="case-note">{b.table.note}</p>}
        </div>
    );
};

// strings have a built-in sub(), so check the type first
const isSub = b => typeof b === 'object' && 'sub' in b;

// one line of work inside a card, folded until its title is clicked (always open in print)
const Case = ({c, t, id}) => {
    const [open, setOpen] = useState(false);
    return (
        <div className={'portfolio-case' + (open ? ' open' : '')}>
            <div className="case-head">
                <h6>
                    <button type="button" className="case-toggle" aria-expanded={open} aria-controls={id}
                            onClick={() => setOpen(!open)}>
                        <svg className="case-arrow" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 1 L8 5 L2.5 9 Z" /></svg>
                        {c.title}
                    </button>
                </h6>
                <p className="portfolio-period">{c.meta}</p>
                <p className="case-summary">{c.summary}</p>
            </div>
            {/* shown while folded; the button above does the same for the keyboard */}
            <img className="case-preview" src={process.env.PUBLIC_URL + '/assets/img/projects/' + c.preview.img}
                 alt={c.preview.alt} width="2000" height="660" onClick={() => setOpen(true)} />
            <div className="case-body" id={id}>
                {['problem', 'solution', 'result'].map(step => (
                    <div className="case-step" key={step}>
                        <p className="case-label">{t(step)}</p>
                        {c[step].map((b, i, all) => {
                            if (i > 0 && isSub(all[i - 1])) return null;
                            // keep a sub heading and the block after it on the same page
                            return isSub(b)
                                ? <div className="case-keep" key={i}><Block b={b} /><Block b={all[i + 1]} /></div>
                                : <Block key={i} b={b} />;
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
};

const Portfolio = ({PortfolioItemData}) => {
    const t = useT();
    return (
        <section id="page-content" className="spacer p-bottom-lg">
            <div id="blog">
                <div className="portfolio wrapper">
                    <h4>{t('projects')}</h4>
                    {PortfolioItemData.map((item, key) => (
                        <div className="portfolio-item" key={key}>
                            <div className="portfolio-head">
                                <div className="portfolio-logo" style={{background: item.gradient}}>{item.logo}</div>
                                <div className="portfolio-titlebox">
                                    <h5 style={{color: item.accent}}>{item.title}</h5>
                                    <p className="portfolio-period">{item.period}</p>
                                </div>
                                <div className="portfolio-links">
                                    {Object.keys(item.links).map((keyName, index) => (
                                        <a key={index} className="portfolio-pill" href={item.links[keyName]}
                                           target="_blank" rel="noopener noreferrer">
                                            {keyName} <span className="arrow">↗</span>
                                        </a>
                                    ))}
                                </div>
                            </div>

                            {item.heroImg ? (
                                <div className={"portfolio-hero portfolio-hero-img" + (item.heroImgOnGradient ? " on-gradient" : "")}
                                     style={item.heroImgOnGradient ? {background: item.gradient} : undefined}>
                                    {item.heroLeft && <span className="hero-flank" dangerouslySetInnerHTML={{__html: item.heroLeft}} />}
                                    {item.heroLeft && <span className="hero-arrow">⟶</span>}
                                    <img src={process.env.PUBLIC_URL + '/assets/img/projects/' + item.heroImg}
                                         alt={item.title} loading="lazy"/>
                                    {item.heroRight && <span className="hero-arrow">⟶</span>}
                                    {item.heroRight && <span className="hero-flank" dangerouslySetInnerHTML={{__html: item.heroRight}} />}
                                </div>
                            ) : (
                                <div className="portfolio-hero" style={{background: item.gradient}}>
                                    <div className="portfolio-hero-mark">
                                        <div className="big">{item.heroTitle}</div>
                                        <div className="sub">{item.heroSub}</div>
                                    </div>
                                </div>
                            )}

                            <h6>{t('overview')}</h6>
                            <p className="portfolio-overview" dangerouslySetInnerHTML={{__html: item.overview}} />

                            {item.cases && item.cases.map((c, index) => <Case key={index} c={c} t={t} id={'case-' + index} />)}

                            {item.roles && (
                                <div className="portfolio-role">
                                    <h6>{item.rolesTitle || t('myRole')}</h6>
                                    <ul className="star-list">
                                        {item.roles.map((role, index) => (
                                            <li key={index} dangerouslySetInnerHTML={{__html: role}} />
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Portfolio;
