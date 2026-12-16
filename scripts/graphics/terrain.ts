import {
    LABEL_LETTER_HEIGHT, LABEL_LETTER_WIDTH,
    MAX_SEA_ISO_DEPTH, MIN_LAND_ISO_Z,
    TERRAIN_COLOR_SEA,
    COLOR_TEXT_L, COLOR_TEXT_L_OUTLINE_L,
    WIDTH_STROKE_OUTLINE, WIDTH_STROKE_UNDERLINE,
    HEIGHT_MAIN_SECTION, HEIGHT_MAIN_SECTION_GAP_VS, HEIGHT_MAIN_SECTION_GAP_VL,
    HEIGHT_FOOTER_VL, HEIGHT_FOOTER_VS, HEIGHT_FOOTER_FADE,
    TERRAIN_TYPES, TERRAIN_COLOR_LAND, TERRAIN_SEA_NOISE,
    WIDTH_PAGE_BG_MAX,
    Y_UNIT_SCALE, X_UNIT_SCALE,
    HEIGHT_MAIN_SECTION_BOAT_VS,
    BOAT_SECTION_SV,
    EL_BODY,
    COLOR_HSL_TERRAIN_SEA
} from "../consts";
import { Canvas } from "./Canvas";
import { LabelLetter } from "./Label";
import { Noise } from "./Noise";
import { Splash } from "./Splash";
import { Cublet } from "./Cublet";
import { tColorLayers, tTerrain } from "../types";
import { LABELS } from "./main";
import {
    isoScale as ISO_SCALE,
    xUnit as X_UNIT,
    yUnit as Y_UNIT,
    zUnit as Z_UNIT,
    rowHeight as ROW_HEIGHT,
    labelIsoZ as LABEL_ISO_Z,
    labelDepressZ as LABEL_DEPRESS_Z
} from "./main";
import { Boat } from "./Boat";
// import { _DEBUG_mockBoat as Boat } from "../_debug";
import { _DEBUG_log } from "../_debug";
import { _DEBUG_renderBaseIso } from "../_debug";


//
// Properties
//

const
    NOISE_SEA = new Noise(...TERRAIN_SEA_NOISE),
    SECTION_TERRAIN: tTerrain[] = [],
    OVERSHOOT_MIN_SEA_ISO_VL = -3,
    OVERSHOOT_MIN_LAND_ISO_VL = 19,
    OVERSHOOT_MIN_OBJ_ISO_VL = 19,
    OVERSHOOT_MAX_SEA_ISO_VL = 9,
    OVERSHOOT_MAX_OBJ_ISO_VL = 9,
    OVERSHOOT_MIN_SEA_ISO_VS = 12,
    OVERSHOOT_MIN_LAND_ISO_VS = 22,
    OVERSHOOT_MIN_OBJ_ISO_VS = 19,
    OVERSHOOT_MAX_SEA_ISO_VS = 9,
    OVERSHOOT_MAX_OBJ_ISO_VS = 9,
    LAND_PRE_RENDER_Q = 10,
    LAND_PRE_RENDER_DEPTH_ISO = 2,
    CAN_SEA_PRE_RENDER = new Canvas(),
    CAN_LAND_PRE_RENDER = new Canvas(),
    BOAT = new Boat(0, 0, true);

let
    overshootMinSea: number,
    overshootMinLand: number,
    overshootMinObj: number,
    overshootMaxSea: number,
    overshootMaxObj: number,
    landPreRenderDepth: number,
    terrainLayout_sectionFullHeight: number,
    terrainLayout_offsetY: number,
    showLetterBack: boolean,
    footerHeight: number,
    footerGrad: CanvasGradient | null = null;


//
// Render functions
//

export function init() {
    LABELS.forEach((_, li) => {
        const T = TERRAIN_TYPES[li % TERRAIN_TYPES.length];
        SECTION_TERRAIN.push({
            x: 0,
            y: 0,
            z: T[1],
            distBase: T[0],
            dist: 0,
            noiseWidthBase: T[2],
            noiseParams: [1, T[3], T[4]],
            noise: new Noise(),
            color: (
                T[5]
                    .map((l, li) => [l, TERRAIN_COLOR_LAND[li]])
                    .filter(l => l[0] as number > -1)
            ) as tColorLayers
        })
    });
}

export function resize(
    width: number,
    height: number,
    canvasOffsetX: number,
    viewportSm: boolean,
    rePreRender: boolean
) {
    // Set variables to mobile or desktop sizes
    showLetterBack = !viewportSm;
    overshootMinSea = (viewportSm ? OVERSHOOT_MIN_SEA_ISO_VS : OVERSHOOT_MIN_SEA_ISO_VL) * ISO_SCALE;
    overshootMaxSea = (viewportSm ? OVERSHOOT_MAX_SEA_ISO_VS : OVERSHOOT_MAX_SEA_ISO_VL) * ISO_SCALE;
    overshootMinObj = (viewportSm ? OVERSHOOT_MIN_OBJ_ISO_VS : OVERSHOOT_MIN_OBJ_ISO_VL) * ISO_SCALE;
    overshootMaxObj = (viewportSm ? OVERSHOOT_MAX_OBJ_ISO_VS : OVERSHOOT_MAX_OBJ_ISO_VL) * ISO_SCALE;
    overshootMinLand = (viewportSm ? OVERSHOOT_MIN_LAND_ISO_VS : OVERSHOOT_MIN_LAND_ISO_VL) * ISO_SCALE;
    landPreRenderDepth = (LAND_PRE_RENDER_DEPTH_ISO * Z_UNIT) + (Y_UNIT);

    if (rePreRender) {
        preRenderTerrain();
    }

    // Position terrain
    const
        TERRAIN_WIDTH = Math.min(width, WIDTH_PAGE_BG_MAX),
        SECTION_GAP = viewportSm ? HEIGHT_MAIN_SECTION_GAP_VS : HEIGHT_MAIN_SECTION_GAP_VL;
    terrainLayout_sectionFullHeight = (HEIGHT_MAIN_SECTION + SECTION_GAP) * height;
    terrainLayout_offsetY = ((1 + SECTION_GAP) * height) - (viewportSm ? height * 0.17 : height * 0.05);

    SECTION_TERRAIN.forEach((t, ti) => {
        t.x =
            canvasOffsetX +
            (width * 0.5) +
            (TERRAIN_WIDTH * (
                viewportSm
                    ? -0.2
                    : (ti % 2 ? -0.25 : 0.25)
            ));
        t.dist = ((t.distBase * TERRAIN_WIDTH) ** 2) * (viewportSm ? 3 : 1);
        t.y =
            terrainLayout_offsetY +
            (ti * terrainLayout_sectionFullHeight) +
            (HEIGHT_MAIN_SECTION * height * 0.5) +
            (viewportSm && ti >= BOAT_SECTION_SV ? HEIGHT_MAIN_SECTION_BOAT_VS * height : 0);
        
        t.noise = new Noise(
            t.noiseParams[0],
            viewportSm ? Math.min(2, t.noiseParams[1]) : t.noiseParams[1],
            t.noiseParams[2]
        );
        t.noise.width = t.noiseWidthBase * (TERRAIN_WIDTH / WIDTH_PAGE_BG_MAX) * (viewportSm ? 2 : 1);

        // Positions cublets
        Cublet.CUBLETS
            .filter(c => c.sectionI === ti)
            .forEach(c => {
                c.x = canvasOffsetX + (
                    viewportSm
                        ? c.RAND_X * TERRAIN_WIDTH
                        : t.x + ((c.RAND_X - 0.5) * TERRAIN_WIDTH * 0.25)
                );
                c.y = t.y + ((TERRAIN_WIDTH * 0.07) + ((c.RAND_Y - 0.5) * TERRAIN_WIDTH * (viewportSm ? 0.3 : 0.15)));
                [c.isoX, c.isoY] = ptFromScreen(
                    c.x,
                    c.y
                ),
                c.setAngle();

                const LAND_Z = getLandZ(c.x, c.y)[0];
                c.inSea = LAND_Z < -1.5;
                c.setAngle(c.inSea);
            });
    });

    // Position boat and calcuate level bounds
    const
        PAD = 8,
        PAD_X = viewportSm ? 0 : PAD / X_UNIT_SCALE,
        PAD_Y = viewportSm ? 0 : PAD / Y_UNIT_SCALE,
        [X, Y] = viewportSm 
            ? ptFromScreen(
                width * 0.5,
                terrainLayout_offsetY +
                (terrainLayout_sectionFullHeight * BOAT_SECTION_SV) +
                (HEIGHT_MAIN_SECTION_BOAT_VS * height * 0.5)
            )
            : ptFromScreen(
                width * 0.2,
                height * 0.875
            ),
        [LEFT, TOP] = ptFromScreen(
            0,
            window.innerHeight * 0.75
        ),
        [RIGHT, BOTTOM] = ptFromScreen(
            window.innerWidth,
            terrainLayout_offsetY + (terrainLayout_sectionFullHeight * SECTION_TERRAIN.length)
        );
    BOAT.setPosition(
        X, Y,
        LEFT + TOP + PAD_Y,
        RIGHT - BOTTOM - PAD_X,
        RIGHT + BOTTOM - PAD_Y,
        LEFT - TOP + PAD_X
    );

    footerGrad = null;
    footerHeight = viewportSm ? HEIGHT_FOOTER_VS : HEIGHT_FOOTER_VL;
}

export function preRenderTerrain() {
    CAN_SEA_PRE_RENDER.setSize(
        X_UNIT,
        (MAX_SEA_ISO_DEPTH + 1) * Z_UNIT
    );
    CAN_LAND_PRE_RENDER.setSize(
        X_UNIT * LAND_PRE_RENDER_Q,
        landPreRenderDepth * TERRAIN_TYPES.length,
    );

    const CL = CAN_LAND_PRE_RENDER.CTX;
    CL.translate(X_UNIT * 0.5, Y_UNIT);
    TERRAIN_TYPES.forEach((_, ti) => {
        CL.save();
            for (let i = 0; i < LAND_PRE_RENDER_Q; i++) {
                renderSingleIso(
                    CL,
                    0, 0,
                    -1 * LAND_PRE_RENDER_DEPTH_ISO, 0,
                    getTerrainColor((8 * (i / LAND_PRE_RENDER_Q)) - 2.9, ti)
                );
                CL.translate(X_UNIT, 0);
            }
        CL.restore();
        CL.translate(0, landPreRenderDepth);
    });

    const CS = CAN_SEA_PRE_RENDER.CTX;
    CS.translate(X_UNIT * 0.5, Y_UNIT);
    renderSingleIso(
        CS,
        0, 0,
        -MAX_SEA_ISO_DEPTH, 0,
        getTerrainColor(MAX_SEA_ISO_DEPTH, -1)
    );
}

export function render(can: Canvas, fades: number[], t: number, dT: number, isViewportSmall: boolean) {
    const C = can.CTX;;

    C.clearRect(0, 0, can.width, can.height);

    C.save();
        // Calculate boat position
        let
            boatDrawn = false,
            [boatScrX, boatScrY] = ptToScreen(BOAT.x, BOAT.y);
        boatScrY += window.scrollY;
        const BOAT_RENDER_DEPTH = boatScrY + (Y_UNIT * 1.75);
        BOAT.step(
            dT,
            (x: number, y: number): [number, boolean] => {
                const
                    SCR_P = ptToScreen(x, y),
                    SEA_Z = getSeaZ(t, x, y, SCR_P[0], SCR_P[1]),
                    LAND_Z = getLandZ(SCR_P[0], SCR_P[1] + window.scrollY)[0];
                return SEA_Z > LAND_Z
                    ? [SEA_Z, false]
                    : [LAND_Z, true];
            }
        );

        // Move viewport to match boat
        if (BOAT.hasControl) {
            const
                SY = window.scrollY,
                WH = window.innerHeight,
                BC_TOP = WH * (0.3 + (0.5 * (1 - Math.min(1, (SY / WH))))),
                BC_BOTTOM = WH * 0.8,
                DT = boatScrY - (SY + BC_TOP),
                DB = boatScrY - (SY + BC_BOTTOM);
            if (DT < 0) {
                window.scrollBy(0, DT);
            } else if (DB > 0) {  
                window.scrollBy(0, DB);
            }
        }

        // Calculate viewport
        const
            MIN_Y_SEA = Math.max(
                isViewportSmall ? can.height - 175 : can.height * 0.75,
                window.scrollY - overshootMinSea
            ),
            MIN_Y_LAND = MIN_Y_SEA - overshootMinLand,
            MIN_Y_OBJ = MIN_Y_SEA - overshootMinObj,
            MAX_Y_SEA = can.height + window.scrollY + overshootMaxSea,
            MAX_Y_OBJ = MAX_Y_SEA + overshootMaxObj;
            
        // Find visible objects
        const
            LETTERS = LabelLetter.LETTERS.filter(l => l.y > MIN_Y_OBJ && l.y < MAX_Y_OBJ),
            CUBLETS = Cublet.CUBLETS.filter(c => c.y > MIN_Y_OBJ && c.y < MAX_Y_OBJ);
        LETTERS.forEach(l => l.drawen = false);

        let offsetRow = false;
        C.translate(0, window.scrollY * -1);

        // Render
        for (let y = MIN_Y_OBJ; y < MAX_Y_OBJ; y += ROW_HEIGHT) {
            offsetRow = !offsetRow;

            // Terrain
            if (y >= MIN_Y_LAND && y <= MAX_Y_SEA) {
                if (!boatDrawn && y > BOAT_RENDER_DEPTH) {
                    const HORZ_Z = getHorizonIsoZ(boatScrY)
                    BOAT.render(
                        can,
                        boatScrX,
                        boatScrY - ((BOAT.z - HORZ_Z) * Z_UNIT),
                        HORZ_Z * Z_UNIT
                    );
                    boatDrawn = true;
                }

                const HORIZON_ISO_Z = getHorizonIsoZOfRow(offsetRow, y);
                for (let x = 0; x < can.width + X_UNIT; x += X_UNIT) {
                    const
                        ISO_PT = ptFromScreen(
                            x + (offsetRow ? X_UNIT * 0.5 : 0),
                            y
                        ),
                        SCR_PT = ptToScreen(...ISO_PT),
                        [LAND_Z, SEA_Z, MAX_Z, SECTION_I] = getTerrainIsoZ(
                            t,
                            ...ISO_PT,
                            ...SCR_PT,
                            HORIZON_ISO_Z
                        );

                    renderTerrainIso(
                        can,
                        ...SCR_PT,
                        ...ISO_PT,
                        LAND_Z, SEA_Z,
                        y >= MIN_Y_SEA,
                        SECTION_I,
                        HORIZON_ISO_Z
                    );

                    const CUBE = CUBLETS.find(c => c.hideFade < 1 && c.isoX === ISO_PT[0] && c.isoY === ISO_PT[1]);
                    if (CUBE) {
                        renderCublet(
                            can,
                            CUBE,
                            CUBE.caught
                                ? CUBE.x
                                : SCR_PT[0],
                            (
                                CUBE.caught
                                    ? CUBE.y 
                                    : SCR_PT[1] + window.scrollY
                            ) - (MAX_Z * Z_UNIT),
                            fades[CUBE.sectionI]
                        );
                    };
                }
            }

            // Labels
            LETTERS
                .filter(l => !l.drawen && l.y <= y)
                .forEach(l => {
                    renderLetter(can, t, l);
                    l.drawen = true;
                });
        }

        // Footer
        if (!footerGrad) {
            footerGrad = C.createLinearGradient(
                0, EL_BODY.clientHeight - footerHeight,
                0, EL_BODY.clientHeight - footerHeight + HEIGHT_FOOTER_FADE
            );
            const HSL = COLOR_HSL_TERRAIN_SEA.slice(0, 3);
            HSL[2] *= 0.7;
            footerGrad.addColorStop(0, `hsl(${ HSL.join(' ') } / 0)`);
            footerGrad.addColorStop(1, `hsl(${ HSL.join(' ') } / 1)`);
        }
        C.fillStyle = footerGrad;
        C.fillRect(0, EL_BODY.clientHeight - footerHeight, can.width, footerHeight + 2);
        
        Splash.splashes.forEach(s => s.step(dT));
    C.restore();
}

// Draw isometic terrain blocks for one x, y point
function renderTerrainIso(
    can: Canvas,
    x: number, y: number,
    isoX: number, isoY: number,
    landZ: number, seaZ: number,
    drawSea: boolean,
    sectionI: number,
    horizonIsoZ: number
) {
    const MIN_Z = MIN_LAND_ISO_Z - horizonIsoZ;

    // Render land
    if (landZ > MIN_Z) {
        can.drawFromCanvas(
            CAN_LAND_PRE_RENDER.CAN,
            X_UNIT * Math.floor(LAND_PRE_RENDER_Q * Math.min(1, Math.max(0, ((landZ + horizonIsoZ) + 3) / 8))),
            (sectionI % TERRAIN_TYPES.length) * landPreRenderDepth,
            X_UNIT, landPreRenderDepth,
            x - (X_UNIT * 0.5),
            y - (landZ * Z_UNIT) - Y_UNIT + window.scrollY
        );
    }

    if (drawSea) {
        // Render sea independent of land
        if (landZ <= MIN_Z || seaZ - landZ > MAX_SEA_ISO_DEPTH) {
            can.drawFromCanvas(
                CAN_SEA_PRE_RENDER.CAN,
                x - (X_UNIT * 0.5),
                y - (seaZ * Z_UNIT) - Y_UNIT + window.scrollY
            );
        }
        
        // Render shallow sea over land
        else if (seaZ > landZ) {
            renderSingleIso(
                can.CTX,
                isoX, isoY,
                landZ, seaZ,
                getTerrainColor(seaZ - landZ, -1)
            );
        }
    }
}

// Draw a single isometic block
export function renderSingleIso(
    c: CanvasRenderingContext2D,
    x: number, y: number,
    z0: number, z: number,
    color: string[]
) {
    const H = (z - z0) * 2;
    c.save();

    c.scale(-ISO_SCALE, ISO_SCALE);
    c.translate(
        (x * -2) + (y * 2),
        x + y + (z * -2)
    );
    c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-2, -1);
        c.lineTo(0, -2);
        c.lineTo(2, -1);
    c.fillStyle = color[0];
    c.fill();
    c.beginPath();
        c.moveTo(0, H);
        c.lineTo(-2, H - 1);
        c.lineTo(-2, -1);
        c.lineTo(0, 0);
    c.fillStyle = color[1]
    c.fill();
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, H);
        c.lineTo(2, H - 1);
        c.lineTo(2, -1);
        c.fillStyle = color[2];
        c.fill();
    c.restore();
}

function renderLetter(
    can: Canvas,
    t: number,
    letter: LabelLetter,
) {
    const
        C = can.CTX,
        LABEL = letter.LABEL,
        LABEL_DEPRESS = LABEL.pressAni.value * LABEL_DEPRESS_Z,
        HORIZON_Z = getHorizonIsoZ(letter.y),
        HORIZON_Z_LETTER = HORIZON_Z * Z_UNIT * 1.25,
        TERRAIN_Z = getTerrainIsoZ(
            t,
            ...ptFromScreen(letter.x, letter.y),
            letter.x, letter.y - window.scrollY,
            HORIZON_Z
        )[2] * Z_UNIT;
    
    C.save();
        C.translate(
            LABEL_LETTER_WIDTH * -0.5,
            LABEL_LETTER_HEIGHT * -1.5
        );

        C.save();

            // Shadow
            C.save();
                const
                    SHADOW_SIZE = 1 + (LABEL_DEPRESS * 0.005),
                    HALF_CAN_W = letter.CAN_BG.width * 0.5,
                    HALF_CAN_H = letter.CAN_BG.height * 0.5;
                C.translate(
                    letter.x + HALF_CAN_W,
                    letter.y - TERRAIN_Z + HALF_CAN_H
                );
                C.scale(SHADOW_SIZE, SHADOW_SIZE);
                can.drawFromCanvas(
                    letter.CAN_BG.CAN,
                    HALF_CAN_W * -1,
                    HALF_CAN_H * -1
                );
            C.restore();

            // Letter
            C.translate(
                letter.x,
                letter.y + HORIZON_Z_LETTER - LABEL_ISO_Z + LABEL_DEPRESS
            );
            let scale = Math.max(showLetterBack ? -1 : 0, 1 - (HORIZON_Z / 6));
            C.scale(1, scale);
            can.drawFromCanvas(
                letter.CAN_FG.CAN,
                0, 0
            );

        C.restore();

        // Underline
        if (letter.LAST_LINE) {
            LABEL.setY(HORIZON_Z_LETTER * 1.25);

            const HOVER = LABEL.hoverAni.value;
            if (HOVER) {
                const PTS: [number, number][] = LABEL.LETTERS
                    .slice(letter.LABEL.LETTERS.length - letter.LAST_LINE)
                    .map(l => [
                        l.x + (X_UNIT * 1.5),
                        l.y - Y_UNIT + LABEL_DEPRESS +
                        (getHorizonIsoZ(l.y) * Z_UNIT)
                    ]);
                PTS.unshift([
                    PTS[0][0] - ((PTS[1][0] - PTS[0][0]) * 0.2),
                    PTS[0][1] - ((PTS[1][1] - PTS[0][1]) * 0.2)
                ]);
                PTS.push([
                    PTS[PTS.length - 1][0] - ((PTS[PTS.length - 2][0] - PTS[PTS.length - 1][0]) * 0.2),
                    PTS[PTS.length - 1][1] - ((PTS[PTS.length - 2][1] - PTS[PTS.length - 1][1]) * 0.2)
                ]);

                C.beginPath();
                    for (let i = 0; i < PTS.length; i++) {
                        C.lineTo(...PTS[i]);
                    }
                    C.translate(
                        WIDTH_STROKE_UNDERLINE * HOVER * -1.25,
                        WIDTH_STROKE_UNDERLINE * HOVER * -0.75
                    );
                    for (let i = PTS.length - 1; i >= 0; i--) {
                        C.lineTo(...PTS[i]);
                    }
                C.closePath();
                C.strokeStyle = COLOR_TEXT_L_OUTLINE_L;
                C.lineWidth = WIDTH_STROKE_OUTLINE * 2 * HOVER;
                C.stroke();
                C.fillStyle = COLOR_TEXT_L;
                C.fill();
            }
        }
    C.restore();
}

function renderCublet(
    can: Canvas,
    cube: Cublet,
    x: number,
    y: number,
    fade: number
) {
    const C = can.CTX;

    // Add variations to cube launch times and speeds
    if (fade) {
        fade = Math.max(0, fade - (cube.RAND_X * 0.125)) * (0.875 + (cube.RAND_Y * 0.25));
    }
    
    C.save();
        C.globalAlpha = fade ? Math.max(0, 1 - ((fade * 1.1) + cube.hideFade)) : 1;
        cube.draw(
            can,
            x,
            y - (ISO_SCALE * (cube.inSea ? 0.875 : 1.75)) - (fade * Z_UNIT * 30)
        );
    C.restore();
}


//
// Color
//

function getTerrainColor(z: number, sectionI: number): string[] {
    let c, alpha = 1;
    if (sectionI === -1) {
        c = TERRAIN_COLOR_SEA;
        alpha = c[3] * (z < 0.2 ? z / 0.2 : 1);
    } else {
        z = Math.min(1, Math.max(0, (z + 3) / 8));
        const
            COLORS = SECTION_TERRAIN[sectionI].color,
            CI = COLORS.findIndex(c => z <= c[0]),
            C0 = COLORS[CI - 1],
            C1 = COLORS[CI],
            R = 1 - ((C1[0] - z) / (C1[0] - C0[0]));
        c = C0[1].map((h, i) => h + ((C1[1][i] - h) * R));
    }

    return [0, 8, 12]
        .map(h => `hsl(${ c[0] } ${ c[1] }% ${ c[2] - h }% / ${ alpha })`);
}


//
// Co-ordinate look-ups
//

export function ptFromScreen(x: number, y: number, float: boolean = false): [number, number] {
    x *= -0.5;
    y *= 0.5;

    let
        wx = y - (x * 0.5),
        wy = x + wx;
    x = wx;
    y = wy;

    x /= ISO_SCALE;
    y /= ISO_SCALE;

    if (!float) {
        x = Math.floor(x);
        y = Math.floor(y);
    }

    return [x, y];
}

export function ptToScreen(x: number, y: number): [number, number] {
    x *= ISO_SCALE;
    y *= ISO_SCALE;

    x = y - x,
    y = y - x * 0.5;

    x /= -0.5;
    y /= 0.5;

    return [x, y - window.scrollY];
}

function getHorizonIsoZOfRow(xOffset: boolean = false, y: number): number {
    y = xOffset
        ?   Math.floor((y * 0.5 / ISO_SCALE) + 0.5) +
            Math.floor((y * 0.5 / ISO_SCALE) - 0.5)
        :   Math.floor (y * 0.5 / ISO_SCALE) * 2;

    return getHorizonIsoZ(y * ISO_SCALE);
}

function getHorizonIsoZ(y: number): number {
    y -= window.scrollY;
    return y < 450 ? Math.pow((1 - ((y - 170) / 280)) * 1.9, 2) : 0;
}

function getTerrainIsoZ(
    t: number,
    x: number, y: number,
    sx: number, sy: number,
    horizonIsoZ: number
): [number, number, number, number] {
    const
        [LAND_Z, SECTION_I] = getLandZ(sx, sy + window.scrollY),
        SEA_Z = getSeaZ(t, x, y, sx, sy);
    return [
        LAND_Z - horizonIsoZ,
        SEA_Z - horizonIsoZ,
        Math.max(SEA_Z - horizonIsoZ, LAND_Z - horizonIsoZ),
        SECTION_I
    ];
}

function getLandZ(x: number, y: number): [number, number] {
    const
        SECTION_I = Math.floor((y - terrainLayout_offsetY) / terrainLayout_sectionFullHeight),
        PEAK = SECTION_TERRAIN[SECTION_I];

    if (!PEAK) {
        return [MIN_LAND_ISO_Z, 0];
    }

    const
        DX = PEAK.x - x,
        DY = PEAK.y - y;

    return [
        MIN_LAND_ISO_Z + (
            (Math.max(0, (PEAK.dist - (DX**2 + DY**2)) / PEAK.dist) * PEAK.z) *
            (1 + PEAK.noise.get(DX, DY))
        ),
        SECTION_I
    ];
}

function getSeaZ(t: number, x: number, y: number, sx: number, sy: number): number {
    return (
        // Ebb
        Math.cos((y + (x * 0.25) + (t * 200)) * 0.125) +

        // Splash waves
        Splash.splashes.reduce((sum, s) => sum + s.getZ(sx, sy), 0) +

        // Noise
        NOISE_SEA.get(x, y)
    );
}
