import { CAN_QUALITY, COLOR_TEXT_L, CUBLET_SEEDS } from "../consts";
import { tPoint2, tPoint3 } from "../types";
import { Rand, toKebabCase } from "../util";
import { DATA as CUBLET_PIXELS } from "../../data/images";
import { isoScale as ISO_SCALE, LABELS } from "./main";
import { Canvas } from "./Canvas";

export class Cublet {
    public static readonly CUBLETS: Cublet[] = [];
    public static readonly RANDS: Rand[] = [];

    private readonly _WIDTH: number = 1.5;
    private readonly _CAN = new Canvas();
    private readonly _PIXELS?: number[];
    private _pts: tPoint3[] = [];
    private _X_ANG: number = 0;
    private _Y_ANG: number = 0;
    
    public readonly RAND_X: number;
    public readonly RAND_Y: number;
    public x: number = 0;
    public y: number = 0;
    public isoX: number = 0;
    public isoY: number = 0;
    public inSea: boolean = false;
    public sectionI: number = 0;
    public caught: boolean = false;
    public hideFade: number = 0;

    constructor(sectionI: number, title: string) {
        this.sectionI = sectionI;
        this._PIXELS = CUBLET_PIXELS[toKebabCase(title)];

        let rand = Cublet.RANDS[sectionI];
        if (!rand) {
            rand = new Rand(CUBLET_SEEDS[sectionI] + sectionI);
            Cublet.RANDS.push(rand);
        }
        this.RAND_X = rand.get();
        this.RAND_Y = rand.get();

        Cublet.CUBLETS.push(this);
    }

    public draw(can: Canvas, x: number, y: number, large: boolean = false) {
        const
            HW = this._CAN.CAN.width * 0.5 / CAN_QUALITY,
            SCALE = large ? 1.5 : 1,
            SQUISH = LABELS[this.sectionI].pressAni.value * 0.25;
        can.drawFromCanvas(
            this._CAN.CAN,
            x - HW,
            y - HW + (SQUISH * ISO_SCALE * this._WIDTH * 2),
            SCALE,
            SCALE * (1 - SQUISH)
        );
    }

    public setAngle(rand: boolean = false) {
        this._X_ANG = rand ? this.RAND_X * Math.PI * 2 : 0.615;
        this._Y_ANG = rand ? this.RAND_Y * Math.PI * 2 : 0.785 - (this.RAND_Y > 0.5 ? 1.57 : 0);
        this._rotate(0);
        this._preRender();
    }

    private _rotate(dAng: number) {
        this._Y_ANG += dAng;

        this._pts = [
            [ 1,  1,  1],
            [ 1, -1,  1],
            [-1, -1,  1],
            [-1,  1,  1],
            [ 1,  1, -1],
            [ 1, -1, -1],
            [-1, -1, -1],
            [-1,  1, -1]
        ]
            .map(p => p.map(v => v * this._WIDTH * ISO_SCALE * 0.5))
            .map(p => this._rotatePoint(p as tPoint3));
    }

    private _rotatePoint(p: tPoint3): tPoint3 {
        let [x, y, z] = p;
        p[0] = x*Math.cos(this._Y_ANG) + z*Math.sin(this._Y_ANG);
        p[2] = z*Math.cos(this._Y_ANG) - x*Math.sin(this._Y_ANG);

        [x, y, z] = p;
        p[1] = y*Math.cos(this._X_ANG) - z*Math.sin(this._X_ANG);
        p[2] = y*Math.sin(this._X_ANG) + z*Math.cos(this._X_ANG);

        return p as tPoint3;
    }

    private _preRender() {
        const
            W = this._WIDTH * ISO_SCALE * 1.8,
            C = this._CAN.CTX,
            PTS = this._pts as any as tPoint2[];

        this._CAN.setSize(W, W);
        this._CAN.CTX.translate(W * 0.5, W * 0.5);

        C.save();
            C.beginPath();
                for (let i = 0; i < 4; i++) {
                    C.lineTo(...PTS[i]);
                }
                C.lineTo(...PTS[0]);
                for (let i = 4; i < 8; i++) {
                    C.lineTo(...PTS[i]);
                }
                C.lineTo(...PTS[4]);
                for (let i = 1; i < 4; i++) {
                    C.moveTo(...PTS[i]);
                    C.lineTo(...PTS[i + 4]);
                }
            C.strokeStyle = COLOR_TEXT_L;
            C.fillStyle = COLOR_TEXT_L;
            C.lineWidth = 2;
            C.stroke();
            if (this._PIXELS) {
                const
                    HALF_W = this._WIDTH * ISO_SCALE * 0.5,
                    PIX_W = (this._PIXELS.length / 3)**0.5;
                for (let y = -HALF_W + 2; y < HALF_W - 2; y++) {
                    for (let x = -HALF_W + 2; x < HALF_W - 2; x++) {
                        const
                            PIX_X = Math.floor(((y + HALF_W) / (this._WIDTH * ISO_SCALE)) * PIX_W),
                            PIX_Y = Math.floor(((x + HALF_W) / (this._WIDTH * ISO_SCALE)) * PIX_W),
                            PIX_I = ((PIX_Y * PIX_W) + PIX_X) * 3,
                            [ROT_X, ROT_Y] = this._rotatePoint([x, y, -HALF_W]);
                        C.fillStyle = `rgb(${ this._PIXELS[PIX_I] }, ${ this._PIXELS[PIX_I + 1] }, ${ this._PIXELS[PIX_I + 2] })`;
                        C.fillRect(ROT_X, ROT_Y, 1, 1);
                    }
                }
            }
        C.restore();
    }
}