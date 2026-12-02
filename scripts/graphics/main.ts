import {
    SKY_HEIGHT_RATIO,
    DURATION_PAGE_OPEN,
    ISO_SCALE_LG, ISO_SCALE_SM,
    X_UNIT_SCALE, Y_UNIT_SCALE, Z_UNIT_SCALE, ROW_HEIGHT_SCALE,
    LABEL_DEPRESS_Z_SCALE, LABEL_LETTER_HEIGHT, LABEL_LINE_HEIGHT, LABEL_Z_SCALE,
    DURATION_TOPIC_CUBLET_UP,
    DURATION_TOPIC_CUBLET_DOWN,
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
    LABELS: Label[] = [],
    CUBLETS: Cublet[][] = PROJECT_DATA
        .map((t, ti) => t.projects.map(p => new Cublet(ti, p.title)));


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
    labelLineHeighteIso: number = 1;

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
// Init
//

export function init() {
    CAN_SEA.CAN.onmousemove = e => Splash.createSplash(e.clientX, e.clientY);
    CAN_SEA.CAN.onclick = e => Splash.createSplash(e.clientX, e.clientY, 2);
    EL_TOPIC_BUTTONS.forEach((el, i) => {
        LABELS.push(new Label(el, i));
        fades.push(new Ease([DURATION_TOPIC_CUBLET_UP, DURATION_TOPIC_CUBLET_DOWN], eEaseType.EaseIn));
    });
    initTerrain();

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

        isoScale            = isViewportSmall ? ISO_SCALE_SM : ISO_SCALE_LG;
        xUnit               = X_UNIT_SCALE * isoScale;
        yUnit               = Y_UNIT_SCALE * isoScale;
        zUnit               = Z_UNIT_SCALE * isoScale;
        rowHeight           = ROW_HEIGHT_SCALE * isoScale;
        labelIsoZ           = LABEL_Z_SCALE * zUnit;
        labelDepressZ       = LABEL_DEPRESS_Z_SCALE * zUnit;
        labelLetterSpaceIso = LABEL_LETTER_HEIGHT / isoScale;
        labelLineHeighteIso = LABEL_LINE_HEIGHT / isoScale;

        LABELS.forEach(l => l.preRender(viewportSm));
    }

    CAN_SKY.setSize(canvasWidth, canvasHeight * SKY_HEIGHT_RATIO);
    renderSky(CAN_SKY);
    CAN_SEA.setSize(canvasWidth, canvasHeight);

    LABELS.forEach(l => l.setPosition(pageWidth, pageHeight, CANVAS_OFFSET_X, viewportSm));
    resizeTerrain(pageWidth, pageHeight, CANVAS_OFFSET_X, viewportSm, BREAKPOINT_HIT || isInitial);
}

export function renderFrame() {
    renderSingleFrame = true;
}


//
// Animation loop
//

function animate(t: number = 0, dT: number = 1) {
    _DEBUG_logClear();

    if (!paused || renderSingleFrame) {
        _DEBUG_logDt(dT);

        Ease.step(dT);
        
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

function renderSky(can: Canvas) {
    const
        RAND = new Rand(),
        COUNT = 50,
        SCALE = (can.width * can.height) / 650000;

    for (let i = 0; i < COUNT * SCALE; i++) {
        const
            X = RAND.get() * can.width,
            Y = RAND.get() * can.height;
        can.CTX.fillStyle = `hsl(${ RAND.get(360, 0, true) }deg, 100%, 90%)`
        can.CTX.save();
            can.CTX.translate(X, Y);
            can.CTX.rotate(0.785);
            const W = 1 + (RAND.get() * 2);
            can.CTX.fillRect(0, 0, W, W);
        can.CTX.restore();
    }
}
