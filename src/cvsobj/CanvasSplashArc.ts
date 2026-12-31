import { animate, easeOutCirc, random } from '../anime';
import CanvasArc from './CanvasArc';
export default class CanvasSplashArc extends CanvasArc {
    constructor(e: MouseEvent) {
        super();
        this.params = {
            x: e.clientX,
            y: e.clientY,
            radius: 4,
        };
        var distanceInterval = 200;
        animate(this.params, {
            x: { from: e.clientX, to: random(e.clientX - distanceInterval, e.clientX + distanceInterval) },
            y: { from: e.clientY, to: random(e.clientY - distanceInterval, e.clientY + distanceInterval) },
            radius: { from: 8, to: 0 },
        }, {
            easing: easeOutCirc,
            duration: 700,
            complete: this.onComplete.bind(this)
        });
    }
}
