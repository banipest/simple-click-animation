/** 숫자 속성만 다루는 작은 애니메이션 엔진 */

type Easing = (t: number) => number;
export interface Tween { from: number, to: number, easing?: Easing }

interface Animation {
    target: any,
    tweens: { [key: string]: Tween },
    easing: Easing,
    duration: number,
    complete: () => void,
    elapsed: number,
    /** 탭이 숨겨졌다 돌아오면 null로 되돌려 멈춘 시점부터 이어감 */
    startTime: number | null,
}

export const linear: Easing = t => t;
export const easeOutQuint: Easing = t => 1 - Math.pow(1 - t, 5);
export const easeOutCirc: Easing = t => 1 - (1 - Math.sqrt(1 - (1 - t) * (1 - t)));

/** min 이상 max 이하의 정수 */
export function random(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

let running: Animation[] = [];
let frame = 0;

function apply({ target, tweens, easing, duration, elapsed }: Animation) {
    const progress = Math.min(elapsed / duration, 1);
    for (const key of Object.keys(tweens)) {
        const { from, to, easing: own } = tweens[key];
        target[key] = from + (own || easing)(progress) * (to - from);
    }
}

function tick(now: number) {
    for (const animation of running) {
        if (animation.startTime === null) animation.startTime = now - animation.elapsed;
        animation.elapsed = now - animation.startTime;
        apply(animation);
        if (animation.elapsed >= animation.duration) animation.complete();
    }
    running = running.filter(({ elapsed, duration }) => elapsed < duration);
    frame = running.length ? requestAnimationFrame(tick) : 0;
}

document.addEventListener("visibilitychange", () => {
    for (const animation of running) animation.startTime = null;
});

export function animate(
    target: any,
    tweens: { [key: string]: Tween },
    { easing, duration, complete }: { easing: Easing, duration: number, complete: () => void }
) {
    const animation: Animation = { target, tweens, easing, duration, complete, elapsed: 0, startTime: null };
    apply(animation);
    running.push(animation);
    if (!frame) frame = requestAnimationFrame(tick);
}
