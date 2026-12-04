import { MAX_DT, TARGET_FPS } from "./consts";
import { iWindow, tHTMLEvent, tHTMLTemplateResult, tHTMLTemplateVar } from "./types";


//
// User agent
//

export function isSafari() {
    return (
        navigator.vendor && navigator.vendor.indexOf('Apple') > -1 &&
        navigator.userAgent &&
        navigator.userAgent.indexOf('CriOS') == -1 &&
        navigator.userAgent.indexOf('FxiOS') == -1
    );
}

//
// Animation
//

declare const window: iWindow;
export function requestFrameScaled(
    cb: (dt: number) => void,
    fps = TARGET_FPS
) {
    const
        T = +new Date(),
        DT = T - (window.prevFrameTime || T);
    window.prevFrameTime = T;
    window.requestAnimationFrame(() => cb(Math.min(DT / fps, MAX_DT)));
};

export function msToFrames(ms: number) {
    return (ms / 1000) * TARGET_FPS;
}

export async function loadFont(name: string, src: string) {
    try {
        const F = await new FontFace(name, src).load();
        document.fonts.add(F);
        document.fonts.check(`16px ${ name }`, 'test string');
    } catch (e) {
        console.warn('Font unavailable');
    }
    return;
}


//
// Random
//

export class Rand {
    private readonly _RNG = [0x80000000, 1103515245, 12345, 8881155010];

    constructor(seed?: number) {
        if (!seed) {
            this._RNG[3] = this.get(10**10);
        } else {
            this._RNG[3] = seed;
        }
    }

    public get(max: number = 1, min: number = 0, int: boolean = false): number {
        this._RNG[3] = (this._RNG[1] * this._RNG[3] + this._RNG[2]) % this._RNG[0];
        const
            FLOAT = this._RNG[3] / this._RNG[0],
            SCALED = min + (FLOAT * (max - min));

        return int ? Math.floor(SCALED) : SCALED;
    }

    get seed(): number {
        return this._RNG[3];
    }
}


//
// Array functions
//

export function easeArray(base: number[], target: number[], amount: number): number[] {
    amount = Math.max(0, Math.min(1, amount));
    const
        L = Math.max(base.length, target.length),
        C = new Array(L);
    for (let i = 0; i < L; i++) {
        const
            B = base[i] ?? target[i],
            T = target[i] ?? base[i];
        C[i] = B - ((B - T) * amount);
    }
    return C;
}

export function arrayFromHex(hex: string): number[] {
    hex = hex.replace('#', '');
    const L = hex.length < 5 ? 1 : 2;
    let arr = [];
    for (let i = 0; i < hex.length; i += L) {
        arr.push(parseInt(hex.substring(i, i + L), 16));
    }
    return arr;
}

export function arrayToColor(arr: number[], type = 'rgb'): string {
    return `${ type }(${
        arr
            .map((c, ci) => ci === 3 ? '/ ' + c : c)
            .join(' ')
    })`;
}




//
// HTML
//

export { toKebabCase } from './util-common';

export function getEl<tEl extends HTMLElement = HTMLDivElement>(query: string): tEl {
    return document.querySelector(query) as tEl;
}

export function getEls<tEl extends HTMLElement = HTMLDivElement>(query: string): tEl[] {
    return  Array.from(document.querySelectorAll(query)) as tEl[];
}

export function html(
    strs: TemplateStringsArray,
    ...vars: (tHTMLTemplateVar | tHTMLTemplateVar[])[]
): tHTMLTemplateResult {
    const
        STRS = Array.from(strs),
        CHILD_RESULTS: tHTMLTemplateResult[] = [],
        EVENTS: [string, tHTMLEvent][] = [],
        EL_TEMP = document.createElement('div');

    // Flatten array vars
    vars = vars.flatMap((v, vi) => {
        if (typeof v === 'object' && !v[0].hasOwnProperty('tagName')) {
            STRS.splice(vi + 1, 0, ...new Array(v.length - 1).fill(''));
            return v as tHTMLTemplateVar[];
        }
        return [v];
    });
    
    EL_TEMP.innerHTML = STRS
        .map((s, si, sarr) => {
            // Store child results
            if (typeof vars[si] === 'object') {
                CHILD_RESULTS.push(vars[si] as tHTMLTemplateResult);
                return s + `<div _child="${ CHILD_RESULTS.length - 1}"></div>`;
            }

            // Store events
            if (typeof vars[si] === 'function') {
                return s.replace(
                    /([^\s=]+)\s*=\s*(["']?)$/,
                    (_, eventName, quote) => {
                        EVENTS.push([
                            eventName.replace(/^on/, ''),
                            vars[si] as tHTMLEvent
                        ]);
                        return `_event-${ EVENTS.length - 1 }=${ quote }`;
                    }
                );
            }

            // Concat with var values
            return si === sarr.length - 1 ? s : s + vars[si];
        })
        .join('')

        // Tag capture elements
        .replace(
            /<#([^\s>]+)/g,
            (_, tagName) => `<${ tagName } _capture`
        );

    // Apply event listeners
    EVENTS.forEach((e, i) => {
        const
            ATTR = '_event-' + i,
            EL = EL_TEMP.querySelector(`[${ ATTR }]`)!;
        EL.addEventListener(...e);
        EL.removeAttribute(ATTR);
    });

    // Capture elements
    const EL_CAPTURES = Array.from(EL_TEMP.querySelectorAll('[_capture]')) as HTMLElement[];
    EL_CAPTURES.forEach(el => el.removeAttribute('_capture'));

    // Insert child results
    CHILD_RESULTS.forEach((els, i) => {
        const EL = EL_TEMP.querySelector(`[_child="${ i }"]`)!;
        EL.insertAdjacentElement('beforebegin', els[0]);
        EL.parentElement?.removeChild(EL);
    });

    return [
        EL_TEMP.children[0] as HTMLElement,
        ...EL_CAPTURES,
        ...CHILD_RESULTS
            .map(c => c.slice(1))
            .flat()
    ];
}
