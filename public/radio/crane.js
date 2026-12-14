// Separate paper folds traced in the coordinates of the original cabin illustration.
const head = new Path2D(`M387 393 L471 345 Q469 303 502 281 L511 280
 C533 217 647 214 653 312 L648 311 L647 335
 C673 389 620 431 579 407 L554 390 L519 369 L528 397 Q496 401 480 377 Z
 M536 302 L552 303 L583 309 L590 320 Q608 309 621 313
 C621 256 587 248 575 259 Q558 262 539 286 Z`)
const neck = new Path2D('M517 370L578 349L652 510L647 611L614 689L592 685Z')
const rear = new Path2D('M650 509L849 265L837 391L722 591L646 579Z')
const body = new Path2D('M612 690L651 509L700 523L910 552L830 680L784 674L769 684L721 675L671 692L672 686Z')
const wing = new Path2D('M693 525L1006 218L913 554Z')
const breast = new Path2D('M613 688L650 509L695 525L770 684L720 675L671 691L672 685Z')

export function crane(ctx,texture,x,y,scale,time,energy) {
  const {sin,cos,PI}=Math
  const beat=time*2*PI*76/60
  const sway=sin(beat/4)
  const nod=(.5+.5*cos(beat))**2
  const accent=(.5+.5*sin(beat/12))**8
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(scale,scale)
  ctx.translate(-700,-689)
  ctx.save()
  ctx.translate(714,688)
  ctx.scale(1,.10)
  const shadow=ctx.createRadialGradient(0,0,10,0,0,200)
  shadow.addColorStop(0,'#210603f5')
  shadow.addColorStop(1,'#21060300')
  ctx.fillStyle=shadow
  ctx.fillRect(-200,-200,400,400)
  ctx.restore()

  function fold(shape){
    ctx.save()
    ctx.clip(shape,'evenodd')
    ctx.drawImage(texture,0,0,1254,1254)
    ctx.restore()
  }
  function turn(x,y,angle){
    ctx.translate(x,y)
    ctx.rotate(angle)
    ctx.translate(-x,-y)
  }
  ctx.save()
  turn(653,510,-.012*sway-energy*.065*accent)
  fold(rear)
  ctx.restore()
  ctx.save()
  turn(608,679,.013*sway-energy*(.045*nod+.016*sin(beat/2)))
  fold(neck)
  turn(567,380,.025*sway-energy*(.102*nod+.052*accent))
  fold(head)
  ctx.restore()
  fold(body)
  // The wing tip swings towards the camera while both ends of its crease stay fixed.
  ctx.save()
  ctx.translate(693,525)
  ctx.rotate(.131)
  const lift=.018*(1+sway)+energy*(.045*nod+.19*accent)
  ctx.transform(1,0,lift,1-lift*.42,0,0)
  ctx.rotate(-.131)
  ctx.translate(-693,-525)
  fold(wing)
  ctx.fillStyle='rgba(255,153,85,'+lift*.39+')'
  ctx.fill(wing)
  ctx.restore()
  fold(breast)
  ctx.restore()
}
