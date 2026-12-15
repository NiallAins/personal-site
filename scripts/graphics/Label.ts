import {
    CLASS_TOPIC_BUTTON_DISABLED,
    COLOR_TEXT_L, COLOR_TEXT_L_OUTLINE_L, COLOR_TEXT_L_OUTLINE_D, COLOR_TEXT_SHADOW,
    HEIGHT_MAIN_SECTION,
    HEIGHT_MAIN_SECTION_GAP_VS, HEIGHT_MAIN_SECTION_GAP_VL,
    FONT_WEIGHT_SECTION,
    LABEL_ANGLE, LABEL_LETTER_SHADOW_BLUR, 
    LABEL_LETTER_HEIGHT, LABEL_LETTER_WIDTH, LABEL_LINE_HEIGHT, FONT_SIZE_SECTION,
    LABEL_LETTER_HEIGHT_SM, LABEL_LETTER_WIDTH_SM, LABEL_LINE_HEIGHT_SM, FONT_SIZE_SECTION_SM,
    WIDTH_PAGE_MAX,
    WIDTH_STROKE_OUTLINE,
    FONT_FAM_TITLE_PRIMARY,
    FONT_FAM_TITLE_FALLBACK,
    DURATION_SH,
    DURATION_TOPIC_BUTTON_DOWN,
    DURATION_TOPIC_BUTTON_UP,
    DURATION_TOPIC_BUTTON_DELAY,
    HEIGHT_MAIN_SECTION_BOAT_VS,
    BOAT_SECTION_SV
} from "../consts";
import { eEaseState } from "../types";
import { isSafari } from "../util";
import { Canvas } from "./Canvas";
import { Ease } from "./Ease";
import { isoScale as ISO_SCALE, labelIsoZ as LABEL_ISO_Z } from "./main";
import { Splash } from "./Splash";

export class Label {
    private EL: HTMLButtonElement;
    private readonly BREAK_CHAR: string = '/';
    private removeSplashTrigger?: () => void;
    
    public readonly LETTERS: LabelLetter[];
    public readonly INDEX: number;

    public pressAni: Ease = new Ease(
        [
            DURATION_TOPIC_BUTTON_DOWN, DURATION_TOPIC_BUTTON_UP,
            0, DURATION_TOPIC_BUTTON_DELAY
        ]
    );
    public hoverAni: Ease = new Ease(DURATION_SH);

    constructor(el: HTMLButtonElement, index: number) {
        this.EL = el;
        this.INDEX = index;

        // Keyboard click
        this.EL.onclick = e => { e.pointerType ? null : this.pressAni.play(eEaseState.ForwardReverse) };
        
        // Mouse click
        this.EL.onmousedown = () => this.pressAni.play(eEaseState.Forward);
        this.EL.onmouseup = () => setTimeout(() => this.pressAni.queue(eEaseState.Backward));

        // Touch click
        this.EL.ontouchstart = () => {
            this.pressAni.play(eEaseState.Forward);
            this.EL.dataset.touchstart = 'true';
        }
        this.EL.ontouchend = e => {
            if (this.EL.dataset.touchstart) {
                setTimeout(() => this.pressAni.queue(eEaseState.Backward));
                delete this.EL.dataset.touchstart;
                e.preventDefault();
            }
        };
        this.EL.ontouchmove = e => {
            if (this.EL.dataset.touchstart) {
                this.pressAni.play(eEaseState.Backward);
                e.preventDefault();
            }
            delete this.EL.dataset.touchstart;
        }

        // Mouse hover
        this.EL.onpointerenter = e => e.pointerType === 'touch' ? null : this.hoverAni.play(eEaseState.Forward);
        this.EL.onpointerleave = e => {
            if (e.pointerType !== 'touch') {
                this.pressAni.play(eEaseState.Backward);
                this.hoverAni.play(eEaseState.Backward);
            }
        };

        this.EL.oncontextmenu = e => e.pointerType === 'touch' ? e.preventDefault() : null;

        this.EL.setAttribute('aria-label', this.EL.innerText);
        this.EL.innerText = this.EL.innerText.replace(/ /g, '');

        const LAST_LINE = this.EL.innerText
            .match(new RegExp(`(^|\\${ this.BREAK_CHAR })([^\\${ this.BREAK_CHAR }]+)$`))![2]
            .length;
        this.LETTERS = this.EL.innerText
            .split('')
            .filter(l => l !== ' ')
            .map((l, li, lArr) => new LabelLetter(
                this,
                l,
                li === lArr.length - LAST_LINE ? LAST_LINE : 0
            ));
        this.EL.innerText = this.EL.innerText.replace(this.BREAK_CHAR, this.BREAK_CHAR + ' ');
    }

    public setPosition(pageWidth: number, pageHeight: number, canvasOffsetX: number, viewportSm: boolean) {
        const
            LETTER_WIDTH = viewportSm ? LABEL_LETTER_WIDTH_SM : LABEL_LETTER_WIDTH,
            LETTER_HEIGHT = viewportSm ? LABEL_LETTER_HEIGHT_SM : LABEL_LETTER_HEIGHT,
            LINE_HEIGHT = viewportSm ? LABEL_LINE_HEIGHT_SM : LABEL_LINE_HEIGHT;

        const
            BREAK = this.LETTERS.findIndex(l => l.LETTER === this.BREAK_CHAR),
            LINE_0_LENGTH = BREAK === -1 ? this.LETTERS.length - 1 : BREAK,
            LINE_1_LENGTH = this.LETTERS.length - LINE_0_LENGTH,
            LINE_0_WIDTH = (LINE_0_LENGTH * LETTER_WIDTH),
            LINE_1_WIDTH = (LINE_1_LENGTH * LETTER_WIDTH),
            LINE_0_OFF_X = (LINE_0_WIDTH * -0.5) + (LETTER_WIDTH * 0.5),
            LINE_1_OFF_X = (LINE_1_WIDTH * -0.5) + (LETTER_WIDTH * 0.5),
            LINE_0_OFF_Y = LETTER_HEIGHT * -0.5,
            LINE_1_OFF_Y = LINE_0_OFF_Y + LINE_HEIGHT;

        const
            IS_LEFT = this.INDEX % 2 === 0,
            SECTION_WIDTH = Math.min(pageWidth, WIDTH_PAGE_MAX) * 0.5,
            SECTION_HEIGHT = pageHeight * HEIGHT_MAIN_SECTION,
            SECTION_GAP = pageHeight * (viewportSm ? HEIGHT_MAIN_SECTION_GAP_VS : HEIGHT_MAIN_SECTION_GAP_VL),
            ALIGN_X = viewportSm
                ? 0
                : IS_LEFT
                ? -0.5
                : 0.5,
            SECTION_OFFSET_X =
                canvasOffsetX +
                (pageWidth * (viewportSm && this.LETTERS.length < 12 ? 0.6 : 0.5)) +
                (SECTION_WIDTH * ALIGN_X) -
                (LETTER_WIDTH * 0.5),
            SECTION_OFFSET_Y =
                pageHeight +
                SECTION_GAP +
                (this.INDEX * (SECTION_HEIGHT + SECTION_GAP)) +
                (SECTION_HEIGHT * 0.5) +
                (viewportSm ? pageHeight * 0.17 : 0) +
                (LETTER_HEIGHT * 0.25) +
                LABEL_ISO_Z +
                (viewportSm && this.INDEX >= BOAT_SECTION_SV ? HEIGHT_MAIN_SECTION_BOAT_VS * pageHeight : 0);

        this.LETTERS.forEach((l, li) => {
            const
                LINE_1 = li > LINE_0_LENGTH,
                X =
                    (LINE_1 ? LINE_1_OFF_X : LINE_0_OFF_X) +
                    ((LINE_1 ? li - LINE_0_LENGTH : li) * LETTER_WIDTH),
                Y = LINE_1 ? LINE_1_OFF_Y : LINE_0_OFF_Y,
                MAG = Math.sqrt(X**2 + Y**2),
                ANG = Math.atan2(Y, X) + LABEL_ANGLE;

            l.x = SECTION_OFFSET_X + (Math.cos(ANG) * MAG);
            l.y = SECTION_OFFSET_Y + (Math.sin(ANG) * MAG);
        });

        const
            CENTER_X = (this.LETTERS[0].x + this.LETTERS[this.LETTERS.length - 1].x) * 0.5,
            CENTER_Y = (this.LETTERS[0].y + this.LETTERS[this.LETTERS.length - 1].y) * 0.5;
        this.removeSplashTrigger?.();
        this.removeSplashTrigger = this.pressAni.addEventListener(
            'forwardcomplete',
            () => Splash.createSplash(CENTER_X, CENTER_Y - window.scrollY, 2)
        );
    }

    public preRender(isSmallViewport: boolean) {
        this.LETTERS.forEach(l => l.preRender(isSmallViewport));
    }

    public setY(y: number) {
        this.EL.style.top = y + 24 + 'px';
        this.EL.classList.toggle(CLASS_TOPIC_BUTTON_DISABLED, y > 100);
    }
}

export class LabelLetter {
    public static readonly LETTERS: LabelLetter[] = [];
    
    public x: number = 0;
    public y: number = 0;
    public drawen: boolean = false;
    public readonly LETTER: string;
    public readonly CAN_FG: Canvas = new Canvas();
    public readonly CAN_BG: Canvas = new Canvas();
    public readonly LAST_LINE: number;
    public readonly LABEL: Label;

    constructor(parent: Label, letter: string, lastLine: number) {
        this.LABEL = parent;
        this.LETTER = letter;
        this.LAST_LINE = lastLine;

        LabelLetter.LETTERS.push(this);
    }

    public preRender(isViewportSmall: boolean) {
        const
            CTX_FG = this.CAN_FG.CTX,
            CTX_BG = this.CAN_BG.CTX,
            CAN_W = isViewportSmall ? LABEL_LETTER_WIDTH_SM : LABEL_LETTER_WIDTH,
            CAN_H = isViewportSmall ? LABEL_LETTER_WIDTH_SM : LABEL_LETTER_WIDTH,
            FONT_SIZE = (isViewportSmall ? FONT_SIZE_SECTION_SM : FONT_SIZE_SECTION) / ISO_SCALE,
            OFF_X = (isViewportSmall ? LABEL_LETTER_WIDTH_SM : LABEL_LETTER_WIDTH) * 0.55,
            OFF_Y = (isViewportSmall ? LABEL_LETTER_HEIGHT_SM : LABEL_LETTER_HEIGHT) * 0.4,
            STROKE_OUTLINE = WIDTH_STROKE_OUTLINE * (2 / ISO_SCALE);

        const FONT_PRE = `${ FONT_WEIGHT_SECTION } ${ FONT_SIZE }px`;
        let font = `${ FONT_PRE } ${ FONT_FAM_TITLE_PRIMARY }`;
        if (!document.fonts.check(font, this.LETTER)) {
            font = `${ FONT_PRE } ${ FONT_FAM_TITLE_FALLBACK }`;
        }

        const renderChar = (c: CanvasRenderingContext2D) => {
            c.save();
                c.font = font;
                c.textAlign = 'center';
                c.textBaseline = 'middle';
                c.lineWidth = STROKE_OUTLINE;

                c.translate(OFF_X, OFF_Y);
                c.scale(1.25 * ISO_SCALE, 0.75 * ISO_SCALE);
                c.rotate(-0.7);
                c.strokeText(this.LETTER, 0, 0);
                c.fillText(this.LETTER, 0, 0);
            c.restore();
        };

        this.CAN_FG.setSize(CAN_W, CAN_H);
        this.CAN_BG.setSize(CAN_W, CAN_H);


        if (isSafari()) {
            // Fake blur required for safari
            const SAFARI_BLUR = LABEL_LETTER_SHADOW_BLUR * 2;
            CTX_FG.save();
                CTX_FG.strokeStyle = '#0000';
                CTX_FG.fillStyle = COLOR_TEXT_SHADOW;
                CTX_BG.imageSmoothingQuality = 'high';
                CTX_FG.imageSmoothingEnabled = true;
                CTX_FG.scale(1 / SAFARI_BLUR, 1 / SAFARI_BLUR);
                renderChar(CTX_FG);
            CTX_FG.restore();
            CTX_BG.save();
                CTX_BG.imageSmoothingEnabled = true;
                CTX_BG.imageSmoothingQuality = 'high';
                this.CAN_BG.drawFromCanvas(this.CAN_FG.CAN, 0, 0, SAFARI_BLUR);
            CTX_BG.restore();
            CTX_FG.clearRect(0, 0, CAN_W, CAN_W);

            CTX_FG.save();
                CTX_FG.strokeStyle = isViewportSmall ? COLOR_TEXT_L_OUTLINE_D : COLOR_TEXT_L_OUTLINE_L;
                CTX_FG.fillStyle = COLOR_TEXT_L;
                renderChar(CTX_FG);
            CTX_FG.restore();
        } else {
            CTX_FG.strokeStyle = isViewportSmall ? COLOR_TEXT_L_OUTLINE_D : COLOR_TEXT_L_OUTLINE_L;
            CTX_FG.fillStyle = COLOR_TEXT_L;
            renderChar(CTX_FG);
            
            CTX_BG.strokeStyle = '#0000';
            CTX_BG.fillStyle = COLOR_TEXT_SHADOW;
            CTX_BG.filter = `blur(${ LABEL_LETTER_SHADOW_BLUR }px)`;
            renderChar(CTX_BG);
        }
    }
}