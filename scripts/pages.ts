import {
    CLASS_PAGE_INACTIVE, CLASS_PAGE_CLOSING, CLASS_PAGE_SUB_OPENING, CLASS_PROJECT_LINK_MISSING, CLASS_INITIAL_VISIT,
    DURATION_PAGE_OPEN, DURATION_PROJECT_OPEN_DELAY, DURATION_MAIN_CLOSE_DELAY,
    COLOR_BG_DL,
    EL_PAGE_MAIN, EL_HEADER_NAV_LINKS_CONTACT, EL_HEADER_NAV_LINKS_EXPERIENCE, EL_TOPICS, EL_PAGE_CLOSES,
    EL_PAGE_CONTACT, EL_PAGE_EXPERIENCE, EL_PAGE_PROJECT, EL_PROJECT_CLOSE, EL_PROJECT_DESC, EL_PROJECT_IMAGE,
    EL_PROJECT_LINK_CODE, EL_PROJECT_LINK_LIVE, EL_PROJECT_TAGS, EL_PROJECT_TITLE, EL_PAGE_TOPIC, EL_BODY,
    ROUTES,
    TOKEN_PREVIOUS_VISIT, TOKEN_PREVIOUS_VISIT_SET,
    HEIGHT_MAIN_SECTION, HEIGHT_MAIN_SECTION_GAP_VL, HEIGHT_MAIN_SECTION_GAP_VS, WIDTH_BLOCK_LABEL_PAD,
    VAR_LABEL_SCALE,
    URL_QUERY_HAS_BACK,
} from "./consts";
import { PROJECT_DATA } from "../data/projects";
import { renderFrame, toggleSectionOpen as toggleGraphicsSectionOpen, triggerIntro } from "./graphics/main";
import { html, toKebabCase } from "./util";
import { DATA_BG } from "../data/images";
import { ePageTag, ePages } from "./types";
import { trackProjectCodePage } from "./analytics";

const
    PAGE_ELS: { [key in ePages]: HTMLElement } = {
        [ePages.Main]: EL_PAGE_MAIN,
        [ePages.Contact]: EL_PAGE_CONTACT,
        [ePages.Experience]: EL_PAGE_EXPERIENCE,
        [ePages.Topic]: EL_PAGE_TOPIC,
        [ePages.Project]: EL_PAGE_PROJECT
    },
    TOPIC_PAGES_CONTENT: HTMLElement[] = [],
    TOPIC_PAGES_IMAGES: { el: HTMLDivElement, url: string }[][] = [],
    BLOCK_LABELS: HTMLElement[][] = [];

export const
    EL_TOPIC_BUTTONS: HTMLButtonElement[] = [];

let
    currentOpenPage: ePages | null = null,
    currentOpenTopic: number = -1,
    prevMainFocusEl: HTMLElement | null = null,
    prevTopicFocusEl: HTMLElement | null = null,
    transitionDelayTimeout: number = -1,
    transitionDelayToTimeout: number = -1,
    transitionDurationTimeout: number = -1,
    sectionHeight: number = 0,
    sectionHeightOffset: number = 0,
    // When user is linked direct to project page, back button should open main page
    initialLoadOnProject: boolean = false;

export function isMainOpen() {
    return currentOpenPage === ePages.Main;
}

export function initPages() {
    // Contact page
    BLOCK_LABELS.push(Array.from(
        EL_PAGE_CONTACT.querySelectorAll('.block-layout__item-label-content')
    ) as HTMLElement[]);

    // Topic pages
    PROJECT_DATA
        .forEach((topic, ti) => {
            // Add topic button
            const [EL_TOPIC, EL_TOPIC_BUTTON] = html`
                <div class="topics__section">
                    <#button
                        class="topics__section-button"
                        onclick="${ e => {
                            prevMainFocusEl = e.target as HTMLElement;
                            openPage(ePages.Topic, ti, -1, false)
                        } }"
                        ontouchend="${ e => {
                            if ((e.target as HTMLElement).dataset.touchstart) {
                                prevMainFocusEl = e.target as HTMLElement;
                                openPage(ePages.Topic, ti, -1, false)
                            }
                        } }"
                        aria-label="Topic: ${ topic.title }. Open topic region"
                    >
                        ${ topic.title }
                    </button>
                </div>
            `;
            EL_TOPICS.appendChild(EL_TOPIC);
            EL_TOPIC_BUTTONS.push(EL_TOPIC_BUTTON as HTMLButtonElement);

            const PROJECT_BLOCKS = topic.projects
                .map((project, pi) => html`
                    <div class="block-layout__slot">
                        <button
                            class="block-layout__item"
                            onclick="${ e => {
                                prevTopicFocusEl = e.target as HTMLElement;
                                openPage(ePages.Project, ti, pi, false);
                            } }"
                            aria-label="Project: ${ project.title }. Open project region"
                        >
                            <div></div>
                            <#div
                                class="block-layout__item-image"
                                style="--bg-color: ${ DATA_BG[toKebabCase(project.title)] || COLOR_BG_DL }"
                            ></div>
                            <h3 class="block-layout__item-label">
                                <#span class="block-layout__item-label-content">
                                    ${ project.title.replace(/([a-z])([A-Z])/g, '$1&ZeroWidthSpace;$2') }
                                </span>
                            </h3>
                        </button>
                    </div>
                `);

            const TOPIC_PAGE = html`
                <div>
                    <h2 class="sr-only">
                        Project topic: ${ topic.title }
                    </h2>
                    <div class="block-layout">
                        ${ PROJECT_BLOCKS }
                    </div>
                </div>
            `;

            BLOCK_LABELS.push(PROJECT_BLOCKS.map(p => p[2]));
            TOPIC_PAGES_CONTENT.push(TOPIC_PAGE[0]);
            TOPIC_PAGES_IMAGES.push(
                PROJECT_BLOCKS.map((b, bi) => ({
                    el: b[1] as HTMLDivElement,
                    url: `url(thumbnails/${ toKebabCase(topic.projects[bi].title) }.sm.png)`
                }))
            );
        });

    // Nav pages
    EL_HEADER_NAV_LINKS_EXPERIENCE.onclick = () => openPage(ePages.Experience);
    EL_HEADER_NAV_LINKS_CONTACT.onclick = () => openPage(ePages.Contact);

    // Close buttons
    EL_PAGE_CLOSES.forEach(el => el.onclick = () => openPage(ePages.Main));
    EL_PROJECT_CLOSE.onclick = () => openPage(ePages.Topic, currentOpenTopic);

    // Esc key to close layer
    window.addEventListener('keydown', e => {
        if (e.code === 'Escape' && currentOpenPage !== ePages.Main) {
            openPage(
                currentOpenPage === ePages.Project ? ePages.Topic : ePages.Main,
                currentOpenTopic
            );
        }
    });
}

export function resize(pageHeight: number, viewportSm: boolean) {
    sectionHeight = pageHeight * (HEIGHT_MAIN_SECTION + (viewportSm ? HEIGHT_MAIN_SECTION_GAP_VS : HEIGHT_MAIN_SECTION_GAP_VL));
    sectionHeightOffset = pageHeight * (viewportSm ? 1.125 : 0.9);

    BLOCK_LABELS.forEach(t => t.forEach(p => p.style.removeProperty(VAR_LABEL_SCALE)));

    if (currentOpenPage === ePages.Topic) {
        setLabelSizes(currentOpenTopic);
    } else if (currentOpenPage === null) {
        setLabelSizes(-1);
    }
}


//
// Convert URL hash to page, then open
//

export function openPageFromUrl() {
    const
        HASH = window.location.hash
            .toLowerCase()
            .replace(/#?(.*?)(\?.*|$|\/.*)/, '$1'),
        FIRST_VISIT = !window.sessionStorage.getItem(TOKEN_PREVIOUS_VISIT);

    let
        page = parseInt((Object.entries(ROUTES).find(r => r[1].toLowerCase() === HASH) || ['-1'])[0]),
        topic = -1,
        project = -1;

    if (page === -1) {
        page = ePages.Topic;
        topic = PROJECT_DATA.findIndex(t => toKebabCase(t.title) === HASH);

        if (topic === -1) {
            page = ePages.Project;
            topic = PROJECT_DATA
                .filter(t => !t.hide)
                .findIndex(t => t.projects.some(p => toKebabCase(p.title) === HASH));
            project = topic > -1 ? PROJECT_DATA[topic].projects.findIndex(p => toKebabCase(p.title) === HASH) : -1;

            if (project === -1) {
                page = ePages.Main;
                topic = -1;
            } else if (FIRST_VISIT) {
                initialLoadOnProject = true;
                window.scrollTo(0, 0);
            }
        }
    }

    openPage(page, topic, project, FIRST_VISIT);
}


//
// Open page, or sub page
//

function openPage(page: ePages, topicIndex: number = -1, projectIndex: number = -1, isInitial: boolean = false) {
    if (page === currentOpenPage) {
        return;
    }

    switch (page) {
        case ePages.Main:
            toggleGraphicsSectionOpen(false, currentOpenTopic);
            transitionPage(page);
            setUrl(ROUTES[page]!, isInitial);
            if (!window.sessionStorage.getItem(TOKEN_PREVIOUS_VISIT)) {
                window.scrollTo(0, 0);
                triggerIntro();
                window.sessionStorage.setItem(TOKEN_PREVIOUS_VISIT, TOKEN_PREVIOUS_VISIT_SET);
            } else if (currentOpenTopic === -1) {
                window.scrollTo(0, 0);
            } else {
                window.scrollTo(
                    0,
                    sectionHeightOffset + (currentOpenTopic * sectionHeight)
                );
                renderFrame();
            }
        break;

        case ePages.Experience:
            currentOpenTopic = -1;
            toggleGraphicsSectionOpen(true);
            setLabelSizes(topicIndex);
            transitionPage(page);
            setUrl(ROUTES[page]!, isInitial);
        break;

        case ePages.Contact:
            currentOpenTopic = -1;
            toggleGraphicsSectionOpen(true);
            transitionPage(page);
            setUrl(ROUTES[page]!, isInitial);
        break;

        case ePages.Topic:
            if (initialLoadOnProject) {
                initialLoadOnProject = false;
                openPage(ePages.Main, -1, -1, isInitial);
                return;
            } else {
                EL_PAGE_TOPIC.innerHTML = '';
                EL_PAGE_TOPIC.appendChild(TOPIC_PAGES_CONTENT[topicIndex]);
                currentOpenTopic = topicIndex;
                
                // Lazy load images
                TOPIC_PAGES_IMAGES[topicIndex].forEach(img => img.el.style.setProperty('--bg-url', img.url));

                if (!isInitial) {
                    toggleGraphicsSectionOpen(true, topicIndex);
                }
                setLabelSizes(topicIndex);
                transitionPage(page, currentOpenPage === ePages.Main && !isInitial ? DURATION_MAIN_CLOSE_DELAY : 0);
                setUrl(PROJECT_DATA[topicIndex].title, isInitial);
            }
        break;

        case ePages.Project:
            const
                PROJECT = PROJECT_DATA[topicIndex].projects[projectIndex],
                TITLE_KEBAB = toKebabCase(PROJECT.title);

            EL_PROJECT_TITLE.innerHTML = PROJECT.title;
            EL_PROJECT_DESC.innerHTML = PROJECT.desc
                .map(d => `<p class="project__desc-item">${ d }</p>`)
                .join('\n');
            EL_PROJECT_IMAGE.style.setProperty('--bg-url', `url(thumbnails/${ TITLE_KEBAB }.png)`);
            EL_PROJECT_IMAGE.style.setProperty('--bg-color', DATA_BG[TITLE_KEBAB]);
            currentOpenTopic = topicIndex;

            let
                iconColor0: number | undefined,
                iconColor1: number | undefined;

            EL_PROJECT_TAGS.innerHTML = `<span class="project__tags-tag project__tags-tag--year">${ PROJECT.year }</span>`; 
            EL_PROJECT_TAGS.innerHTML += (PROJECT.tags || [])
                .map((t, ti) => {
                    ti === 0
                        ? iconColor0 = t
                        : ti === 1
                        ? iconColor1 = t
                        : null;
                    return `<span class="project__tags-tag project__tags-tag--${ t }">${ ePageTag[t] }</span>`
                })
                .join('');
            
            iconColor0 = iconColor0 ?? 0;
            iconColor1 = iconColor1 ?? (iconColor0 + 1);

            if (PROJECT.linkLive) {
                EL_PROJECT_LINK_LIVE.classList.remove(CLASS_PROJECT_LINK_MISSING);
                EL_PROJECT_LINK_LIVE.dataset['color'] = String(iconColor0);
                if (PROJECT.externalLink) {
                    EL_PROJECT_LINK_LIVE.href = EL_PROJECT_IMAGE.href = PROJECT.linkLive + '?' + URL_QUERY_HAS_BACK;
                } else {
                    EL_PROJECT_LINK_LIVE.href = EL_PROJECT_IMAGE.href = './' + TITLE_KEBAB;
                }
            } else {
                EL_PROJECT_LINK_LIVE.classList.add(CLASS_PROJECT_LINK_MISSING);
            }
            
            if (PROJECT.linkCode) {
                EL_PROJECT_LINK_CODE.href = PROJECT.linkCode || '#';
                EL_PROJECT_LINK_CODE.classList.remove(CLASS_PROJECT_LINK_MISSING);
                EL_PROJECT_LINK_CODE.dataset['color'] = PROJECT.linkLive ? String(iconColor1) : String(iconColor0);
                EL_PROJECT_LINK_CODE.onclick = trackProjectCodePage.bind(null, PROJECT.title);
            } else {
                EL_PROJECT_LINK_CODE.classList.add(CLASS_PROJECT_LINK_MISSING);
            }

            if (isInitial) {
                EL_PROJECT_CLOSE.classList.add(CLASS_INITIAL_VISIT);
            } else {
                EL_PROJECT_CLOSE.classList.remove(CLASS_INITIAL_VISIT);
                toggleGraphicsSectionOpen(true, topicIndex);
            }
            transitionPage(page, 0, currentOpenPage == ePages.Topic ? DURATION_PROJECT_OPEN_DELAY : 0);
            setUrl(PROJECT.title, isInitial);
        break;
    }

    currentOpenPage = page;
    if (page !== ePages.Main) {
        PAGE_ELS[page].scrollTo(0, 0);
    }
}


//
// Handle animation classes and timing for page transitions
//
// Transition order
//   clear any in progress transitions
//   set all pages to inactive
//   if inital load
//     remove toPage inactive, exit
//   else
//      initial delay
//      fromPage closing animation
//      toPage opening delay
//      toPage remove inactive
//      toPage opening animation
//      fromPage add inactive

function transitionPage(pageTo: ePages, delay: number = 0, delayTo: number = 0) {
    // Reset all pages
    clearTimeout(transitionDelayTimeout);
    clearTimeout(transitionDelayToTimeout);
    clearTimeout(transitionDurationTimeout);
    Object
        .values(PAGE_ELS)
        .forEach(p => {
            p.classList.add(CLASS_PAGE_CLOSING, CLASS_PAGE_INACTIVE);
            p.classList.remove(CLASS_PAGE_SUB_OPENING);
        });

    const
        PAGE_FROM = currentOpenPage,
        EL_TO = PAGE_ELS[pageTo],
        EL_FROM = PAGE_FROM === null ? null : PAGE_ELS[PAGE_FROM],
        TO_SUB_PAGE = PAGE_FROM === ePages.Topic && pageTo === ePages.Project,
        FROM_SUB_PAGE = PAGE_FROM === ePages.Project && pageTo === ePages.Topic;

    // Manage focus
    if (pageTo === ePages.Main) {
        EL_PAGE_MAIN.removeAttribute('inert');
    }

    console.log(
        prevMainFocusEl,
        prevTopicFocusEl?.innerText
    );

    // Initial page load
    if (!EL_FROM) {
        EL_TO.classList.remove(CLASS_PAGE_CLOSING, CLASS_PAGE_INACTIVE);
    }

    // Transition between pages
    else {
        EL_FROM.classList.remove(CLASS_PAGE_INACTIVE, CLASS_PAGE_CLOSING);
        if (FROM_SUB_PAGE) {
            EL_TO.classList.remove(CLASS_PAGE_CLOSING);
            EL_TO.classList.add(CLASS_PAGE_SUB_OPENING);
        }

        EL_TO.classList.remove(CLASS_PAGE_INACTIVE);
        transitionDelayTimeout = setTimeout(() => {
            if (pageTo !== ePages.Main) {
                EL_PAGE_MAIN.setAttribute('inert', '');
            }
            EL_FROM.classList.add(
                TO_SUB_PAGE
                    ? CLASS_PAGE_SUB_OPENING
                    : CLASS_PAGE_CLOSING
            );
            transitionDelayToTimeout = setTimeout(() => {
                EL_TO.classList.remove(CLASS_PAGE_CLOSING, CLASS_PAGE_SUB_OPENING);
            }, Math.max(delayTo, 100));
            transitionDurationTimeout = setTimeout(() => {
                EL_FROM.classList.add(CLASS_PAGE_INACTIVE);

                if (
                    pageTo === ePages.Main &&
                    prevMainFocusEl
                ) {
                    prevMainFocusEl.focus();
                    prevMainFocusEl = null;
                } else if (
                    PAGE_FROM === ePages.Project &&
                    pageTo === ePages.Topic &&
                    prevTopicFocusEl
                ) {
                    prevTopicFocusEl.focus();
                    prevTopicFocusEl = null;
                } else {
                    EL_BODY.focus();
                }
            }, DURATION_PAGE_OPEN);
        }, delay);
    }
}


//
// Set url hash and page title
//

function setUrl(title: string, isInitial: boolean) {
    const HREF = window.location.href.replace(/(#.*)?$/, title ? '#' + toKebabCase(title) : '');
    document.title = document.title.replace(/( \| .*)?$/, title ? ' | ' + title : '');
    if (!isInitial && HREF != window.location.href) {
        window.history.pushState({}, '', new URL(HREF));
    }
}

// Shrink project labels to fit
function setLabelSizes(topicIndex: number) {
    topicIndex += 1;
    const FIRST_BLOCK_SCALE = parseFloat(BLOCK_LABELS[topicIndex][0].style.getPropertyValue(VAR_LABEL_SCALE));

    // Scale labels if not already
    if (!FIRST_BLOCK_SCALE) {
        setTimeout(() => {
            BLOCK_LABELS[topicIndex].forEach(label => {
                const
                    PARENT = label.parentElement as HTMLElement,
                    CHILD = label;
                CHILD.style.setProperty(
                    VAR_LABEL_SCALE,
                    String(Math.min(
                        1,
                        (PARENT.clientWidth - (WIDTH_BLOCK_LABEL_PAD * 2)) / CHILD.clientWidth,
                        (PARENT.clientHeight - (WIDTH_BLOCK_LABEL_PAD * 2)) / CHILD.clientHeight
                    ))
                )
            });
        });
    }
}