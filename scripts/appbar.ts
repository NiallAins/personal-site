import {
    CLASS_PAGE_CLOSING, CLASS_PAGE_INACTIVE, CLASS_PAGE_SUB_OPENING,
    DURATION_SH,
    TOKEN_PREVIOUS_VISIT, TOKEN_PREVIOUS_VISIT_SET,
    URL_QUERY_HAS_BACK
} from "./consts";


//
// Dymanically insert appbar for standalone apps
// {{ values }} are interpolated in build
//

declare const window: Window & {
    umamiBeforeSend: (_: any, payload: { [key: string]: any }) => { [key: string]: any }
    appbarStandalone: string
};
window.appbarStandalone = '{{ isStandalone }}';
if (window.appbarStandalone) {
    const APPBAR_STYLE = document.createElement('link');
    APPBAR_STYLE.setAttribute('rel', 'stylesheet');
    APPBAR_STYLE.setAttribute('href', '{{ base }}appbar-style.css');
    document.head.appendChild(APPBAR_STYLE);

    const APPBAR_TEMPLATE = document.createElement('div');
    APPBAR_TEMPLATE.innerHTML = `{{ appbarHtml }}`;
    document.body.prepend(APPBAR_TEMPLATE);

    const APPBAR_ANALYTICS = document.createElement('script');
    APPBAR_ANALYTICS.setAttribute('src', '{{ umamiSrc }}');
    APPBAR_ANALYTICS.setAttribute('data-website-id', '{{ umamiId }}');
    APPBAR_ANALYTICS.setAttribute('data-tag', `env-{{ isProd ? 'prod' : 'dev' }}`);
    if (location.href.match(/\\?.*{{ umamiTestUser }}/)) {
        localStorage.setItem('{{ umamiTestUser }}', 'true');
    }
    if (localStorage.getItem('{{ umamiTestUser }}') === 'true') {
        APPBAR_ANALYTICS.setAttribute('data-tag', `env-{{ isProd ? 'prod' : 'dev' }}-tester`);
    };
    APPBAR_ANALYTICS.setAttribute('data-before-send', 'umamiBeforeSend');
    window.umamiBeforeSend = (_, payload) => ({
        ...payload,
        title: '{{ title }}',
        url: '/{{ titleKebab }}'
    });
    document.head.appendChild(APPBAR_ANALYTICS);
}


//
// Set back link
//

const
    EL_LINK = document.getElementById('appbar_headerLink') as HTMLAnchorElement,
    HAS_BACK =
        location.href.indexOf('?' + URL_QUERY_HAS_BACK) !== -1 ||
        window.sessionStorage.getItem(TOKEN_PREVIOUS_VISIT) === TOKEN_PREVIOUS_VISIT_SET;

EL_LINK.innerText = HAS_BACK ? 'Back to projects' : 'More projects';
if (!HAS_BACK) {
    EL_LINK.href = EL_LINK.href.replace(/#.*/, '');
}


//
// About button
//

let timeoutAbout = -1;
const
    EL_ABOUT_BUTTON = document.getElementById('appbar_headerAboutButton') as HTMLButtonElement,
    EL_ABOUT_SCRIM = document.getElementById('appbar_headerAboutScrim') as HTMLDivElement,
    EL_ABOUT = document.getElementById('appbar_headerAbout') as HTMLElement;

function toggleAbout(close = false) {
    clearTimeout(timeoutAbout);
    if (!EL_ABOUT.classList.contains(CLASS_PAGE_SUB_OPENING)) {
        if (close) {
            return;
        }
        EL_ABOUT.classList.remove(CLASS_PAGE_INACTIVE);
        timeoutAbout = setTimeout(() => EL_ABOUT.classList.add(CLASS_PAGE_SUB_OPENING));
    } else {
        EL_ABOUT.classList.remove(CLASS_PAGE_SUB_OPENING);
        timeoutAbout = setTimeout(
            () => EL_ABOUT.classList.add(CLASS_PAGE_INACTIVE),
            DURATION_SH
        );
    }
}

EL_ABOUT_BUTTON.classList.add(CLASS_PAGE_INACTIVE);
EL_ABOUT_BUTTON.onclick = () => toggleAbout();
EL_ABOUT_SCRIM.onclick = () => toggleAbout(true);


//
// Close button
//

let timeoutClose = -1;
const 
    EL_APP = document.getElementById('appbar') as HTMLDivElement,
    EL_CLOSE = document.getElementById('appbar_headerClose') as HTMLButtonElement;

function toggleClose() {
    toggleAbout(true);
    clearTimeout(timeoutClose);
    if (EL_APP.classList.contains(CLASS_PAGE_CLOSING)) {
        EL_APP.classList.remove(CLASS_PAGE_INACTIVE)
        timeoutClose = setTimeout(() => EL_APP.classList.remove(CLASS_PAGE_CLOSING));
    } else {
        EL_APP.classList.add(CLASS_PAGE_CLOSING);
        timeoutClose = setTimeout(
            () => EL_APP.classList.add(CLASS_PAGE_INACTIVE),
            DURATION_SH
        );
    }
}

EL_CLOSE.onclick = () => toggleClose();