(() => {
"use strict";
/** 숫자 속성만 다루는 작은 애니메이션 엔진 */

                                          

const linear         = t => t;
const easeOutQuint         = t => 1 - Math.pow(1 - t, 5);
const easeOutCirc         = t => 1 - (1 - Math.sqrt(1 - (1 - t) * (1 - t)));

/** min 이상 max 이하의 정수 */
function random(min        , max        )         {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

let running              = [];
let frame = 0;

function apply({ target, tweens, easing, duration, elapsed }           ) {
    const progress = Math.min(elapsed / duration, 1);
    for (const key of Object.keys(tweens)) {
        const { from, to, easing: own } = tweens[key];
        target[key] = from + (own || easing)(progress) * (to - from);
    }
}

function tick(now        ) {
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

function animate(
    target     ,
    tweens                          ,
    { easing, duration, complete }
) {
    const animation            = { target, tweens, easing, duration, complete, elapsed: 0, startTime: null };
    apply(animation);
    running.push(animation);
    if (!frame) frame = requestAnimationFrame(tick);
}

class CanvasObject{
              pool
              hash

    constructor(){
        this.hash = 'canvas-' + Math.random().toString(36).slice(2)
    }

    /**
     * 애니메이션 종료시 애니메이션을 풀에서 지우기 위한 정의, render 시행전에 이 메서드가 정의되어야함
     * 보통 pool.add 메서드에서 정의됨
     * @param pool
     */
           setPool(pool                 ){
        this.pool = pool
    }

           getHash()       {
        return this.hash
    }

           onComplete(){
        var hash = this.getHash();
        this.pool.remove( hash )
    }

}

class CanvasArc extends CanvasObject{
              params                 ;

    render(ctx                         ){
        const {x, y, radius} = this.params;
        ctx.beginPath();
        ctx.arc(x,y,radius,0,Math.PI * 2)
        ctx.fillStyle="#fff";
        ctx.closePath();
        ctx.fill();
    }
}

class CanvasSplashArc extends CanvasArc {
    constructor(e            ) {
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

class CanvasWaveArc extends CanvasArc {
    constructor(e            ) {
        super();
        this.params = {
            x: e.clientX,
            y: e.clientY,
            radius: 1,
            lineWidth: 1
        };
        animate(this.params, {
            radius: { from: 0, to: 300 },
            lineWidth: { from: 10, to: 0 },
        }, {
            easing: easeOutQuint,
            duration: 1000,
            complete: this.onComplete.bind(this)
        });
    }
    render(ctx                          ) {
        const { x, y, radius, lineWidth } = this.params;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = lineWidth;
        ctx.closePath();
        ctx.stroke();
    }
}

class CanvasRenderPool{
            canvas                   ;
            ctx                          ;
            renderPool                                ;

    constructor(canvas                  ,onClick                                               = () => {}){
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.renderPool = {}
        canvas.width = innerWidth;
        canvas.height = innerHeight;
        this.initEventListener(onClick)
    }
            initEventListener(onClick                                               = () => {}){
        document.querySelector("canvas").addEventListener("click",(e) => {
            onClick(e,this)
        });
    }

           animate(){
        const { ctx } = this;
        this.canvasClear();
        Object.values(this.renderPool).forEach( obj => {
            obj.render(ctx)
        })
        requestAnimationFrame(this.animate.bind(this))
    }

            canvasClear(){
        this.canvas.width = innerWidth;
        this.canvas.height = innerHeight;
    }

    /**
     * 애니메이션 오브젝트를 풀에 추가
     * @param getObject 풀에 추가할 오브젝트를 획득하는 함수
     * @param amount 풀에 추가할 횟수
     */
           add(getObject                   , amount         = 1)                 {
        for( let i = 0; i < amount; i++){
            const obj              = getObject();
            obj.setPool(this);
            const hash = obj.getHash();
            this.renderPool[hash] = obj
        }

        return this;
    }

    /**
     * 풀에서 오브젝트 하나를 삭제, 보통 애니메이션 하나가 종료되었을때 풀에서 지우는 용도로 사용함
     * @param hash 애니메이션의 해쉬키
     */
           remove(hash       ){
        delete this.renderPool[hash]
    }
}

const defaultCanvasPolyhedronInitParam                           = {
    distanceInterval:200,
    lineAmount:3,
}

class CanvasPolyhedron extends CanvasObject{
              params                       ;

    constructor(e            ,initParam                            = {}) {
        initParam = { ...defaultCanvasPolyhedronInitParam, ...initParam};
        const { distanceInterval,lineAmount } = initParam;
        super();
        this.params = {
            x: e.clientX,
            y: e.clientY,
            radius: 5,
            lineWidth: 5,
            lineAmount,
            angle:0,
            distanceInterval:initParam.distanceInterval
        };

        var startAngle = random(0,360);
        animate(this.params, {
            lineWidth: { from: 3, to: 0 },
            x: { from: e.clientX, to: random(e.clientX - distanceInterval, e.clientX + distanceInterval) },
            y: { from: e.clientY, to: random(e.clientY - distanceInterval, e.clientY + distanceInterval) },
            angle: { from: startAngle, to: startAngle + 360, easing: linear },
        }, {
            easing: easeOutQuint,
            duration: 1000,
            complete: this.onComplete.bind(this)
        });
    }

    render(ctx                         ){
        const {x, y, radius,angle, lineWidth, lineAmount} = this.params;

        const angles           = new Array( lineAmount).fill(1).map((v,i) => 360/lineAmount * i + angle)
        const points         = angles.map( angle => getAxis({x,y},radius,angle));
        ctx.beginPath();
        points.forEach((axis,i) => {
            if( i === 0 ) ctx.moveTo(axis.x,axis.y);
             else ctx.lineTo(axis.x,axis.y);
        })
        ctx.closePath();
        ctx.strokeStyle="#fff";
        ctx.lineWidth = lineWidth
        ctx.stroke();
    }
}

/**
 * 좌표 x에서 특정 거리만큼 떨어져있는곳의 좌표 취득
 * @param axis 좌표x
 * @param distance 거리
 * @param angle 각도
 */
function getAxis(axis     ,radius       ,angle       ){
    return {
        x:axis.x + Math.cos(Math.PI/180 * angle) * radius,
        y:axis.y + Math.sin(Math.PI/180 * angle) * radius
    }

}

function onClick(e           ,pool                 ){

    pool
        .add( () => new CanvasSplashArc(e), 10 )
        .add( () => new CanvasWaveArc(e))
        .add( () => new CanvasPolyhedron(e,{lineAmount:random(3,6) }),20)
}

var canvas                   =document.querySelector("#main");
const pool = new CanvasRenderPool( canvas,onClick );
pool.animate();

function click(x       , y       )
{
    var ev = new MouseEvent('click', {
        'view': window,
        'bubbles': true,
        'cancelable': true,
        'screenX': x,
        'screenY': y,
        'clientX': x,
        'clientY': y,
    });

    var el = document.elementFromPoint(x, y);

    el.dispatchEvent(ev);
}
console.log(random(0,innerWidth))
//setInterval(() => click(random(0,innerWidth),random(0,innerHeight)) ,500)
})();
