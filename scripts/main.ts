import {
    BREAKPOINT_MOBILE,
    CLASS_PAGE_POST_FOUC,
    EL_HEADER_NAV_MORE,
    FONT_FAM_TITLE_PRIMARY, FONT_FAM_TITLE_SRC,
    WIDTH_CANVAS_MAX, HEIGHT_CANVAS_MAX,
    VAR_PAGE_HEIGHT,
    WINDOW_RESIZE_DEBOUNCE,
    CLASS_PAGE_VP_SM_LANDSCAPE,
    VAR_VP_HEIGHT
} from './consts';
import { loadFont } from './util';
import { init as initGraphics, setCanvasSize } from './graphics/main';
import { init as initInputs } from './graphics/Inputs';
import { initPages, resize as pageResize, openPageFromUrl } from './pages';

let
    resizeDebounce: number = 0,
    prevWindowWidth: number = 0;
function onResize() {
    if (window.innerWidth !== prevWindowWidth) {
        window.clearTimeout(resizeDebounce);
        resizeDebounce = setTimeout(resize, WINDOW_RESIZE_DEBOUNCE);
    }
}
function resize(isInitial: boolean) {
    const
        VP_WIDTH = window.innerWidth,
        VP_HEIGHT = window.innerHeight,
        VP_SM = Math.min(VP_WIDTH, VP_HEIGHT) < BREAKPOINT_MOBILE,
        VP_SM_LANDSCAPE = VP_SM && VP_WIDTH > VP_HEIGHT,
        RENDER_WIDTH = Math.min(WIDTH_CANVAS_MAX, VP_WIDTH),
        RENDER_HEIGHT = Math.min(HEIGHT_CANVAS_MAX, VP_HEIGHT),
        WIDTH = VP_SM_LANDSCAPE ? (RENDER_WIDTH + RENDER_HEIGHT) * 0.5 : RENDER_WIDTH,
        HEIGHT = VP_SM_LANDSCAPE ? RENDER_WIDTH : RENDER_HEIGHT;

    setCanvasSize(WIDTH, HEIGHT, RENDER_WIDTH, RENDER_HEIGHT, VP_SM, isInitial);
    pageResize(HEIGHT, VP_SM);
    prevWindowWidth = window.innerWidth;
    document.documentElement.style.setProperty(VAR_VP_HEIGHT, VP_HEIGHT + 'px');
    document.documentElement.style.setProperty(VAR_PAGE_HEIGHT, HEIGHT + 'px');
    document.body.classList.toggle(CLASS_PAGE_VP_SM_LANDSCAPE, VP_SM_LANDSCAPE);
}

function moreClick() {
    window.scrollTo({
        top: window.innerHeight,
        behavior: 'smooth'
    });
}

async function init() {
    window.onresize = () => onResize();
    EL_HEADER_NAV_MORE.onclick = () => moreClick();

    initPages();
    await loadFont(
        FONT_FAM_TITLE_PRIMARY,
        FONT_FAM_TITLE_SRC,
    );

    initGraphics();
    initInputs();
    resize(true);

    window.onhashchange = () => openPageFromUrl();
    openPageFromUrl();
    
    // Hide FOUC
    setTimeout(
        () =>  document.body.classList.add(CLASS_PAGE_POST_FOUC),
        1000
    );
}

init();