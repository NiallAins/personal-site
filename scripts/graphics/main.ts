import {
    DURATION_PAGE_OPEN,
    ISO_SCALE_LG, ISO_SCALE_SM,
    X_UNIT_SCALE, Y_UNIT_SCALE, Z_UNIT_SCALE, ROW_HEIGHT_SCALE,
    LABEL_DEPRESS_Z_SCALE, LABEL_LETTER_HEIGHT, LABEL_LINE_HEIGHT, LABEL_Z_SCALE,
    DURATION_TOPIC_CUBLET_UP, DURATION_TOPIC_CUBLET_DOWN,
    EL_BODY, CLASS_PAGE_INTRO,
    CLASS_PAGE_POST_INTRO,
    DURATION_POST_INTRO,
} from "../consts";
import { Canvas } from "./Canvas";
import { Splash } from "./Splash";
import { Label } from "./Label";
import { init as initTerrain, render as renderTerrain, resize as resizeTerrain } from "./terrain";
import { Rand, requestFrameScaled } from "../util";
import { EL_TOPIC_BUTTONS } from "../pages";
import { Cublet } from "./Cublet";
import { PROJECT_DATA } from "../../data/projects";
import { Ease } from "./Ease";
import { _DEBUG_log, _DEBUG_logClear, _DEBUG_logDt } from "../_debug";
import { eEaseState, eEaseType } from "../types";
import { step as inputsStep } from "./Inputs";


//
// Readonly properties
//

const
    CAN_SKY = new Canvas('canvas_sky'),
    CAN_SEA = new Canvas('canvas_sea');

export const
    INTRO_ANI: Ease = new Ease(2500, eEaseType.Linear),
    LABELS: Label[] = [];


//
// Properties
//

let
    isViewportSmall: boolean = false,
    paused: boolean = false,
    renderSingleFrame: boolean = false,
    fades: Ease[] = [],
    sectionOpenTimeout: number = -1,
    clearAniCbLabel: (() => void) | null = null,
    clearAniCbFade: (() => void) | null = null;

export let
    isoScale: number = 1,
    xUnit: number = 1,
    yUnit: number = 1,
    zUnit: number = 1,
    rowHeight: number = 1,
    labelIsoZ: number = 1,
    labelDepressZ: number = 1,
    labelLetterSpaceIso: number = 1,
    labelLineHeighteIso: number = 1,
    delayForIntro: boolean = false;


//
// Init
//

export function init() {
    // Splash interactions
    CAN_SEA.CAN.onmousemove = e => Splash.createSplash(e.clientX, e.clientY);
    CAN_SEA.CAN.onclick = e => Splash.createSplash(e.clientX, e.clientY, 2);

    // Topic buttons, land
    EL_TOPIC_BUTTONS.forEach((el, i) => {
        LABELS.push(new Label(el, i));
        fades.push(new Ease([DURATION_TOPIC_CUBLET_UP, DURATION_TOPIC_CUBLET_DOWN], eEaseType.EaseIn));
    });
    initTerrain();

    // Cublets
    PROJECT_DATA.map((t, ti) => t.projects.map(p => new Cublet(ti, p.title)));

    window.requestAnimationFrame(() => animate());
}

export function setCanvasSize(
    pageWidth: number, pageHeight: number,
    canvasWidth: number, canvasHeight: number,
    viewportSm: boolean,
    isInitial: boolean
) {
    const
        BREAKPOINT_HIT = viewportSm !== isViewportSmall,
        CANVAS_OFFSET_X = (canvasWidth - pageWidth) * 0.5;

    if (BREAKPOINT_HIT || isInitial) {
        isViewportSmall = viewportSm;

        isoScale = isViewportSmall ? ISO_SCALE_SM : ISO_SCALE_LG;
        xUnit = X_UNIT_SCALE * isoScale;
        yUnit = Y_UNIT_SCALE * isoScale;
        zUnit = Z_UNIT_SCALE * isoScale;
        rowHeight = ROW_HEIGHT_SCALE * isoScale;
        labelIsoZ = LABEL_Z_SCALE * zUnit;
        labelDepressZ = LABEL_DEPRESS_Z_SCALE * zUnit;
        labelLetterSpaceIso = LABEL_LETTER_HEIGHT / isoScale;
        labelLineHeighteIso = LABEL_LINE_HEIGHT / isoScale;

        LABELS.forEach(l => l.preRender(viewportSm));
    }

    CAN_SEA.setSize(canvasWidth, canvasHeight);
    CAN_SKY.setSize(canvasWidth, canvasHeight);
    renderSky(CAN_SKY);

    LABELS.forEach(l => l.setPosition(pageWidth, pageHeight, CANVAS_OFFSET_X, viewportSm));
    resizeTerrain(pageWidth, pageHeight, CANVAS_OFFSET_X, viewportSm, BREAKPOINT_HIT || isInitial);
}

export function renderFrame() {
    renderSingleFrame = true;
}

export function toggleSectionOpen(open: boolean, sectionI: number = -1) {
    clearTimeout(sectionOpenTimeout);
    clearAniCbLabel?.();
    clearAniCbFade?.();

    if (open) {
        if (sectionI !== -1) {
            clearAniCbLabel = LABELS[sectionI].pressAni.addEventListener(
                'backwardstart',
                () => {
                    clearAniCbFade = fades[sectionI].addEventListener(
                        'forwardcomplete',
                        () => paused = true,
                        true
                    );
                    fades[sectionI].play(eEaseState.Forward);
                },
                true
            );
        }
    } else {
        sectionOpenTimeout = setTimeout(
            () => {
                paused = false;
                if (sectionI !== -1) {
                    fades[sectionI].play(eEaseState.Backward);
                }
            },
            DURATION_PAGE_OPEN
        );
    }
}


//
// Animation loop
//

function animate(t: number = 0, dT: number = 1) {
    _DEBUG_logClear();
    _DEBUG_logDt(dT);

    if (delayForIntro || !paused || renderSingleFrame) {
        Ease.step(dT);
    }

    if (INTRO_ANI.state) {
        renderIntro(CAN_SKY);

        if (INTRO_ANI.value > 0.75) {
            delayForIntro = false;
            EL_BODY.classList.remove(CLASS_PAGE_INTRO);
            setTimeout(
                () => EL_BODY.classList.remove(CLASS_PAGE_POST_INTRO),
                DURATION_POST_INTRO
            )
        }
    }

    if (!delayForIntro && (!paused || renderSingleFrame)) {
        renderTerrain(CAN_SEA, fades.map(f => f.value), t, dT, isViewportSmall);
        t = (t + (0.00075 * dT)) % 1;
        renderSingleFrame = false;
    }

    inputsStep(dT);
    requestFrameScaled(animate.bind(null, t));
}


//
// Sky
//

export function triggerIntro() {
    EL_BODY.classList.add(CLASS_PAGE_INTRO, CLASS_PAGE_POST_INTRO);
    delayForIntro = true;
    INTRO_ANI.play(eEaseState.Forward, true);
}

function renderIntro(can: Canvas) {
    const
        CTX = can.CTX,
        MAX_R = (can.width + can.height) * 0.125;

    CTX.clearRect(0, 0, can.width, can.height);
    renderSky(can);
    Cublet.CUBLETS.forEach(c => {
        const
            ANG = c.RAND_Y * Math.PI * 2,
            R = c.RAND_X * MAX_R * 2,
            X = Math.cos(ANG) * R,
            Y = Math.sin(ANG) * R,
            RAND_V = c.RAND_X * (1 - c.RAND_Y) * 0.5;

        CTX.save();
            c.draw(
                can,
                X + INTRO_ANI.map(-1 * (MAX_R + (RAND_V * can.width)),  MAX_R + ((1 + RAND_V) * can.width)),
                Y + INTRO_ANI.map(-1 * (MAX_R + (RAND_V * can.height)), MAX_R + ((1 + RAND_V) * can.height)),
                true
            );
        CTX.restore();
    });
}

function renderSky(can: Canvas) {
    const
        RAND = new Rand(),
        COUNT = 50,
        SCALE = (can.width * can.height) / 650000;

    for (let i = 0; i < COUNT * SCALE; i++) {
        const
            X = RAND.get() * can.width,
            Y = RAND.get() * can.height;
        can.CTX.fillStyle = `hsl(${RAND.get(360, 0, true)}deg, 100%, 90%)`
        can.CTX.save();
        can.CTX.translate(X, Y);
        can.CTX.rotate(0.785);
        const W = 1 + (RAND.get() * 2);
        can.CTX.fillRect(0, 0, W, W);
        can.CTX.restore();
    }
}
